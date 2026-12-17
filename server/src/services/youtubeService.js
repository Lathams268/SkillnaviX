import { config } from '../config.js';
import { query } from '../db/index.js';

export const SUPPORTED_VIDEO_LANGUAGES = [
  { code: 'en', label: 'English', queryHint: 'tutorial explained' },
  { code: 'hi', label: 'Hindi', queryHint: 'in Hindi tutorial' },
  { code: 'kn', label: 'Kannada', queryHint: 'in Kannada tutorial' },
  { code: 'ta', label: 'Tamil', queryHint: 'in Tamil tutorial' },
  { code: 'te', label: 'Telugu', queryHint: 'in Telugu tutorial' }
];

const SUPPORTED_LANG_MAP = new Map(SUPPORTED_VIDEO_LANGUAGES.map((l) => [l.code, l]));

export function normalizeVideoLanguage(lang) {
  const code = String(lang || 'en').trim().toLowerCase();
  return SUPPORTED_LANG_MAP.has(code) ? code : 'en';
}

function decodeHtmlEntities(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .trim();
}

function extractVideoIdFromUrl(url) {
  const match = String(url || '').match(/(?:v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : null;
}

function formatCachedRow(row) {
  return {
    videoId: row.video_id,
    title: row.title,
    channel: row.channel_title,
    thumbnailUrl: row.thumbnail_url || `https://i.ytimg.com/vi/${row.video_id}/mqdefault.jpg`,
    url: row.url,
    language: row.language,
    source: row.source,
    publishedAt: row.published_at || null
  };
}

function formatFallbackVideos(fallbackVideos, language) {
  return (Array.isArray(fallbackVideos) ? fallbackVideos : [])
    .filter((v) => v && v.url && v.title)
    .map((v) => {
      const videoId = extractVideoIdFromUrl(v.url) || '';
      return {
        videoId,
        title: v.title,
        channel: v.channel || 'YouTube',
        thumbnailUrl: videoId ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg` : '',
        url: v.url,
        duration: v.duration || '',
        language,
        source: 'saved_curated'
      };
    });
}

/**
 * Fetches at least 3 real YouTube videos for a topic in the chosen language using
 * YouTube Data API v3 on the server, caching results in PostgreSQL (`topic_youtube_videos`).
 * Never invents fake video IDs; handles API quota/limits cleanly with saved content + clear message.
 */
export async function getTopicYoutubeVideos({
  topicKey,
  searchQuery,
  language = 'en',
  fallbackVideos = [],
  minCount = 3,
  maxResults = 4,
  fetchImpl = fetch,
  forceRefresh = false
}) {
  const lang = normalizeVideoLanguage(language);
  const langMeta = SUPPORTED_LANG_MAP.get(lang);

  // 1. Check PostgreSQL cache first
  if (!forceRefresh) {
    const cached = await query(
      `SELECT video_id, title, channel_title, thumbnail_url, url, language, source, published_at
       FROM topic_youtube_videos
       WHERE topic_key = $1 AND language = $2
       ORDER BY position ASC, id ASC`,
      [topicKey, lang]
    );
    if (cached.rows.length >= minCount) {
      return {
        videos: cached.rows.slice(0, maxResults).map(formatCachedRow),
        language: lang,
        languageLabel: langMeta.label,
        fromCache: true,
        apiUsed: false,
        quotaLimited: false,
        notice: null
      };
    }
  }

  // Helper to return any saved content when API is unavailable or quota-limited
  async function loadSavedFallback(notice, { quotaLimited = false } = {}) {
    const anyCached = await query(
      `SELECT video_id, title, channel_title, thumbnail_url, url, language, source, published_at
       FROM topic_youtube_videos
       WHERE topic_key = $1
       ORDER BY CASE WHEN language = $2 THEN 0 ELSE 1 END, position ASC, id ASC
       LIMIT $3`,
      [topicKey, lang, maxResults]
    );
    if (anyCached.rows.length > 0) {
      return {
        videos: anyCached.rows.map(formatCachedRow),
        language: lang,
        languageLabel: langMeta.label,
        fromCache: true,
        apiUsed: false,
        quotaLimited,
        notice
      };
    }
    return {
      videos: formatFallbackVideos(fallbackVideos, lang),
      language: lang,
      languageLabel: langMeta.label,
      fromCache: false,
      apiUsed: false,
      quotaLimited,
      notice
    };
  }

  const apiKey = (
    process.env.NODE_ENV === 'test'
      ? process.env.YOUTUBE_API_KEY || ''
      : process.env.YOUTUBE_API_KEY || config.youtubeApiKey || ''
  ).trim();

  if (!apiKey) {
    return loadSavedFallback(
      'YouTube Data API key is not configured on the server. Showing saved video references.'
    );
  }

  const fullQuery = `${String(searchQuery || '').trim()} ${langMeta.queryHint}`.trim();
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoEmbeddable: 'true',
    safeSearch: 'strict',
    maxResults: String(Math.max(6, maxResults + 2)),
    relevanceLanguage: lang,
    q: fullQuery,
    key: apiKey
  });
  const url = `https://www.googleapis.com/youtube/v3/search?${params.toString()}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);

  try {
    const res = await fetchImpl(url, { method: 'GET', signal: controller.signal });
    const data = await res.json().catch(() => ({}));

    if (res.status === 403 || res.status === 429) {
      const reason = data?.error?.errors?.[0]?.reason || '';
      const isQuota =
        res.status === 429 ||
        /quota|rateLimit|dailyLimit/i.test(reason) ||
        /quota/i.test(String(data?.error?.message || ''));
      return loadSavedFallback(
        isQuota
          ? 'YouTube API daily quota limit reached. Showing saved video references instead.'
          : 'YouTube Data API access was limited (HTTP 403). Showing saved video references instead.',
        { quotaLimited: true }
      );
    }

    if (!res.ok) {
      return loadSavedFallback(
        `YouTube Data API is temporarily unavailable (HTTP ${res.status}). Showing saved videos.`
      );
    }

    const realItems = (Array.isArray(data.items) ? data.items : [])
      .map((item) => {
        const videoId = String(item?.id?.videoId || '').trim();
        const snippet = item?.snippet || {};
        if (!/^[A-Za-z0-9_-]{11}$/.test(videoId)) return null;
        const title = decodeHtmlEntities(snippet.title);
        const channel = decodeHtmlEntities(snippet.channelTitle || 'YouTube');
        if (!title) return null;
        const thumb =
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.default?.url ||
          `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`;
        return {
          videoId,
          title,
          channel,
          thumbnailUrl: thumb,
          url: `https://www.youtube.com/watch?v=${videoId}`,
          publishedAt: snippet.publishedAt || null
        };
      })
      .filter(Boolean)
      .slice(0, maxResults);

    if (realItems.length === 0) {
      return loadSavedFallback(
        `No YouTube results were returned for ${langMeta.label}. Showing saved video references.`
      );
    }

    // Cache verified real YouTube Data API v3 results in PostgreSQL
    for (let idx = 0; idx < realItems.length; idx += 1) {
      const v = realItems[idx];
      await query(
        `INSERT INTO topic_youtube_videos (
           topic_key, language, video_id, title, channel_title,
           thumbnail_url, url, published_at, position, source, fetched_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'youtube_api', NOW())
         ON CONFLICT (topic_key, language, video_id) DO UPDATE SET
           title = EXCLUDED.title,
           channel_title = EXCLUDED.channel_title,
           thumbnail_url = EXCLUDED.thumbnail_url,
           url = EXCLUDED.url,
           position = EXCLUDED.position,
           fetched_at = NOW()`,
        [topicKey, lang, v.videoId, v.title, v.channel, v.thumbnailUrl, v.url, v.publishedAt, idx]
      );
    }

    // If API returned fewer than minCount, top up with saved curated refs (avoiding duplicates)
    const combined = realItems.map((v) => ({ ...v, language: lang, source: 'youtube_api' }));
    if (combined.length < minCount) {
      const seenIds = new Set(combined.map((v) => v.videoId));
      for (const fb of formatFallbackVideos(fallbackVideos, lang)) {
        if (combined.length >= minCount) break;
        if (!fb.videoId || !seenIds.has(fb.videoId)) {
          combined.push(fb);
          if (fb.videoId) seenIds.add(fb.videoId);
        }
      }
    }

    return {
      videos: combined,
      language: lang,
      languageLabel: langMeta.label,
      fromCache: false,
      apiUsed: true,
      quotaLimited: false,
      notice: null
    };
  } catch {
    return loadSavedFallback(
      'Could not reach YouTube Data API right now. Showing saved video references.'
    );
  } finally {
    clearTimeout(timer);
  }
}
