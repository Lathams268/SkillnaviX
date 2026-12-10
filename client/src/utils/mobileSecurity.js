// Cross-platform Mobile Test Security Bridge (Phase 6)
// - Android: enables native FLAG_SECURE (Capacitor PrivacyScreen / ReactNativeWebView / AndroidSecureScreen bridge)
// - iOS: listens for native screenshot detection notifications (cannot block OS screenshots on iOS),
//        flags the test attempt on the server, and warns the student immediately.

export function detectMobilePlatform() {
  if (typeof navigator === 'undefined') return 'web';
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
    return 'ios';
  }
  return 'web';
}

export function enableAndroidSecureWindow() {
  try {
    // 1. Capacitor PrivacyScreen plugin (if wrapped with Capacitor)
    if (window.Capacitor?.Plugins?.PrivacyScreen?.enable) {
      window.Capacitor.Plugins.PrivacyScreen.enable();
      return true;
    }
    // 2. React Native WebView bridge (sets WindowManager.LayoutParams.FLAG_SECURE in native Android)
    if (window.ReactNativeWebView?.postMessage) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'SET_FLAG_SECURE', enabled: true })
      );
      return true;
    }
    // 3. Custom Android WebView JS Interface
    if (window.AndroidSecureScreen?.enableSecureFlag) {
      window.AndroidSecureScreen.enableSecureFlag();
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

export function disableAndroidSecureWindow() {
  try {
    if (window.Capacitor?.Plugins?.PrivacyScreen?.disable) {
      window.Capacitor.Plugins.PrivacyScreen.disable();
    }
    if (window.ReactNativeWebView?.postMessage) {
      window.ReactNativeWebView.postMessage(
        JSON.stringify({ type: 'SET_FLAG_SECURE', enabled: false })
      );
    }
    if (window.AndroidSecureScreen?.disableSecureFlag) {
      window.AndroidSecureScreen.disableSecureFlag();
    }
  } catch {
    // ignore cleanup failures
  }
}

/**
 * Registers iOS screenshot event listeners from Capacitor / React Native WebView / custom event bridge.
 * Returns an unsubscribe cleanup function.
 */
export function subscribeIosScreenshotDetection(onScreenshotDetected) {
  const handleCustomEvent = (e) => {
    onScreenshotDetected(e?.detail?.reason || 'iOS native screenshot notification received');
  };

  const handleMessage = (e) => {
    try {
      const payload = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      if (payload?.type === 'IOS_SCREENSHOT_DETECTED' || payload?.event === 'screenshotTaken') {
        onScreenshotDetected(payload.details || 'iOS screenshot event reported by native wrapper');
      }
    } catch {
      // ignore non-JSON messages
    }
  };

  window.addEventListener('skillnavix:ios-screenshot', handleCustomEvent);
  window.addEventListener('message', handleMessage);
  document.addEventListener('message', handleMessage);

  return () => {
    window.removeEventListener('skillnavix:ios-screenshot', handleCustomEvent);
    window.removeEventListener('message', handleMessage);
    document.removeEventListener('message', handleMessage);
  };
}
