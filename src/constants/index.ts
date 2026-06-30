/**
 * @file App-wide constants for NaviOnboard
 */

import {OnboardingSlide} from '../types';

// ─── Storage Keys ────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  HAS_ONBOARDED: '@NaviOnboard:hasOnboarded',
  RECENT_SEARCHES: '@NaviOnboard:recentSearches',
  LAST_MAP_REGION: '@NaviOnboard:lastMapRegion',
  LAST_ROUTE: '@NaviOnboard:lastRoute',
  ACCESS_TOKEN: '@NaviOnboard:accessToken',
  ACCESS_TOKEN_EXPIRY: '@NaviOnboard:accessTokenExpiry',
} as const;

// ─── API URLs ─────────────────────────────────────────────────────────────────

export const API_BASE_URLS = {
  ATLAS_TOKEN: 'https://outpost.mappls.com/api/security/oauth/token',
  AUTOSUGGEST: 'https://atlas.mappls.com/api/places/autosuggest/json',
  DIRECTIONS: 'https://apis.mappls.com/advancedmaps/v1',
} as const;

// ─── Map Config ───────────────────────────────────────────────────────────────

/** Default map center (New Delhi, India) */
export const DEFAULT_MAP_CENTER = {
  latitude: 28.6139,
  longitude: 77.209,
};

export const MAP_CONFIG = {
  DEFAULT_ZOOM: 13,
  ROUTE_ZOOM: 11,
  DETAIL_ZOOM: 16,
  ANIMATION_DURATION: 800,
} as const;

// ─── Search Config ────────────────────────────────────────────────────────────

export const SEARCH_CONFIG = {
  DEBOUNCE_DELAY_MS: 300,
  MAX_RECENT_SEARCHES: 8,
  MIN_QUERY_LENGTH: 2,
} as const;

// ─── Onboarding Slides ────────────────────────────────────────────────────────

export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: 'slide-1',
    icon: '🗺️',
    title: 'Live Interactive Maps',
    description:
      'Explore India with stunning, real-time Mappls maps. Your location, always beautifully displayed.',
    accentColor: '#6C63FF',
  },
  {
    id: 'slide-2',
    icon: '🔍',
    title: 'Smart Place Search',
    description:
      'Find any place instantly with intelligent autocomplete. Restaurants, landmarks, addresses — all at your fingertips.',
    accentColor: '#FF6584',
  },
  {
    id: 'slide-3',
    icon: '🧭',
    title: 'Turn-by-Turn Navigation',
    description:
      'Get accurate directions with step-by-step guidance. Reach any destination with confidence.',
    accentColor: '#43E97B',
  },
];

// ─── Colors ───────────────────────────────────────────────────────────────────

export const COLORS = {
  // Brand
  PRIMARY: '#6C63FF',
  PRIMARY_DARK: '#4B44D6',
  PRIMARY_LIGHT: '#9C96FF',
  SECONDARY: '#FF6584',
  ACCENT: '#43E97B',

  // Backgrounds
  BG_DARK: '#0D0D1A',
  BG_CARD: '#1A1A2E',
  BG_SURFACE: '#16213E',
  BG_INPUT: '#1F2040',

  // Text
  TEXT_PRIMARY: '#FFFFFF',
  TEXT_SECONDARY: '#A0A8C0',
  TEXT_MUTED: '#666888',
  TEXT_INVERSE: '#0D0D1A',

  // Status
  SUCCESS: '#43E97B',
  WARNING: '#FFB347',
  ERROR: '#FF4757',
  INFO: '#54A0FF',

  // Borders
  BORDER: '#2A2A4A',
  BORDER_FOCUS: '#6C63FF',

  // Map UI
  ROUTE_LINE: '#6C63FF',
  USER_MARKER: '#43E97B',
  DESTINATION_MARKER: '#FF6584',

  // Transparent
  OVERLAY: 'rgba(13, 13, 26, 0.85)',
  CARD_GLASS: 'rgba(26, 26, 46, 0.95)',
} as const;

// ─── Typography ───────────────────────────────────────────────────────────────

export const FONTS = {
  BOLD: 'System',
  SEMIBOLD: 'System',
  REGULAR: 'System',
  LIGHT: 'System',
} as const;

export const FONT_SIZES = {
  XS: 11,
  SM: 13,
  MD: 15,
  LG: 17,
  XL: 20,
  XXL: 24,
  XXXL: 32,
  DISPLAY: 42,
} as const;

// ─── Spacing ──────────────────────────────────────────────────────────────────

export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 16,
  LG: 24,
  XL: 32,
  XXL: 48,
} as const;

// ─── Border Radius ────────────────────────────────────────────────────────────

export const RADIUS = {
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 24,
  FULL: 999,
} as const;
