/**
 * Strips spaces, hyphens, parentheses, and a leading +91 from mobile numbers before validating.
 */
export function cleanMobileNumber(value) {
  let cleaned = String(value || '').trim().replace(/[\s()-]/g, '');
  if (cleaned.startsWith('+91')) {
    cleaned = cleaned.slice(3);
  }
  return cleaned;
}

/**
 * Cleans an email-or-mobile identifier: trims/lowercases email, or strips spaces & leading +91 for mobile.
 */
export function cleanAuthIdentifier(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed) return '';
  if (trimmed.includes('@')) {
    return trimmed.toLowerCase();
  }
  return cleanMobileNumber(trimmed);
}
