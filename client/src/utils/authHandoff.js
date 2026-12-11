// utils/authHandoff.js
import { DB_API, ENDPOINTS } from './api';
import useAuthStore from '../store/authStore';

import useOpenInAppStore from '../store/openInAppStore';

const EXPO_WEB_URL = import.meta.env.VITE_APP_URL;

// Open in app: app.noveleshelf.com links are universal links (iOS) / app
// links (Android) -- they open the Novel eShelf app when it's installed and
// the web app when it isn't. Phones only follow those links from a direct
// tap, not from a redirect that runs after the handoff-token fetch, so on
// phones we show a "Continue" tap (OpenInAppPrompt.jsx) instead of
// redirecting. Desktop keeps the direct redirect to the web app.
// Off unless VITE_OPEN_IN_APP=true -- turn on once the apps are live in the
// stores (until then everyone uses the web app).
function shouldOfferOpenInApp() {
  if (import.meta.env.VITE_OPEN_IN_APP !== 'true') return false;
  const ua = navigator.userAgent || '';
  const isIPadOS = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod|Android/.test(ua) || isIPadOS;
}

export async function sendToExpo(nextPath = '') {
  const { accessToken } = useAuthStore.getState();

  try {
    const res = await fetch(`${DB_API}${ENDPOINTS.createHandoffToken}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    const data = await res.json();

    if (!res.ok) {
      console.error('Failed to create handoff token:', data.error);
      return false;
    }

    const query = nextPath
    ? `token=${data.handoff_token}&next=${encodeURIComponent(nextPath)}`
    : `token=${data.handoff_token}`;
    const handoffUrl = `${EXPO_WEB_URL}/handoff?${query}`;
    if (shouldOfferOpenInApp()) {
      // Handoff tokens last 90s -- plenty for one tap.
      useOpenInAppStore.getState().show(handoffUrl);
    } else {
      window.location.href = handoffUrl;
    }
    return true;
  } catch (err) {
    console.error('sendToExpo error:', err);
    return false;
  }
}

// Which profile a user needs to be in each role.
const ROLE_PROFILE_KEYS = {
  reader: 'profile',
  author: 'author_profile',
  free_author: 'free_author_profile',
  moderator: 'moderator_profile',
  admin: 'admin_profile',
};

/**
 * Exchanges an incoming ?handoff=<token> query param for real auth
 * tokens and logs the user in. Call this once on app load/mount.
 *
 * `role` is the role the user was in on Expo (?role=). setAuth puts them
 * in their default role, so switch to the Expo role if they have that
 * profile; otherwise keep the default.
 */
export async function receiveFromExpo(token, role = null) {
  if (!token) return false;

  try {
    const res = await fetch(`${DB_API}${ENDPOINTS.exchangeHandoffToken}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
    });
    const data = await res.json();

    if (!res.ok) {
      console.error('Failed to exchange handoff token:', data.error);
      return false;
    }

    useAuthStore.getState().setAuth(data.user, data.tokens.access, data.tokens.refresh);

    const profileKey = ROLE_PROFILE_KEYS[role];
    if (profileKey && data.user[profileKey]) {
      useAuthStore.getState().setCurrentRole(role);
    }
    return true;
  } catch (err) {
    console.error('receiveFromExpo error:', err);
    return false;
  }
}