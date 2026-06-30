/**
 * @file Mappls SDK service layer
 *
 * All API calls are wrapped with typed interfaces, error handling, and mock
 * data fallbacks. Clear TODO comments mark where real keys/endpoints are needed.
 *
 * Authentication: Mappls uses OAuth 2.0. We fetch an access token via the
 * Atlas token endpoint using Client ID and Client Secret, then use it as
 * Bearer token for subsequent REST calls.
 */

import Config from 'react-native-config';
import {
  AccessTokenResponse,
  ApiError,
  Coordinates,
  MapplsAutosuggestResponse,
  PlaceResult,
  RouteData,
  RouteStep,
} from '../types';
import {API_BASE_URLS} from '../constants';
import {
  getStorageItem,
  setStorageItem,
} from '../utils/storage';
import {STORAGE_KEYS} from '../constants';

// ─── Token Cache ──────────────────────────────────────────────────────────────

let cachedToken: string | null = null;
let tokenExpiresAt: number = 0;

// ─── SDK Initialization ───────────────────────────────────────────────────────

/**
 * Initializes the Mappls Map SDK with credentials from environment variables.
 * Call this once at app startup in App.tsx.
 *
 * TODO: Ensure your .env file is populated with real Mappls credentials:
 *   MAPPLS_MAP_SDK_KEY=<your_map_sdk_key>
 *   MAPPLS_REST_API_KEY=<your_rest_api_key>
 *   MAPPLS_ATLAS_CLIENT_ID=<your_atlas_client_id>
 *   MAPPLS_ATLAS_CLIENT_SECRET=<your_atlas_client_secret>
 *
 * TODO: Download the platform config files from Mappls Dashboard and place them:
 *   Android: android/app/<appId>.a.olf and android/app/<appId>.a.conf
 *   iOS:     ios/NaviOnboard/<appId>.i.olf and ios/NaviOnboard/<appId>.i.conf
 */
export async function initSDK(): Promise<void> {
  try {
    // Dynamic import to avoid crashing when native module isn't linked yet
    const MapplsGL = await import('mappls-map-react-native').then(
      m => m.default,
    );

    // TODO: Replace with your actual Mappls credentials via .env
    MapplsGL.setMapSDKKey(Config.MAPPLS_MAP_SDK_KEY ?? 'YOUR_MAP_SDK_KEY');
    MapplsGL.setRestAPIKey(Config.MAPPLS_REST_API_KEY ?? 'YOUR_REST_API_KEY');
    MapplsGL.setAtlasClientId(
      Config.MAPPLS_ATLAS_CLIENT_ID ?? 'YOUR_ATLAS_CLIENT_ID',
    );
    MapplsGL.setAtlasClientSecret(
      Config.MAPPLS_ATLAS_CLIENT_SECRET ?? 'YOUR_ATLAS_CLIENT_SECRET',
    );
  } catch (err) {
    // In development/UI review mode without native modules, log but don't crash
    console.warn('[MapplsService] SDK init skipped (native module not found):', err);
  }
}

// ─── Authentication ───────────────────────────────────────────────────────────

/**
 * Fetches or returns a cached Mappls OAuth2 access token.
 * Token is cached in memory and AsyncStorage to avoid redundant requests.
 *
 * @returns Access token string
 * @throws {ApiError} on network or auth failure
 */
export async function getAccessToken(): Promise<string> {
  // Return cached in-memory token if still valid (with 60s buffer)
  if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  // Try AsyncStorage cache
  const storedToken = await getStorageItem<string>(STORAGE_KEYS.ACCESS_TOKEN);
  const storedExpiry = await getStorageItem<number>(
    STORAGE_KEYS.ACCESS_TOKEN_EXPIRY,
  );
  if (
    storedToken &&
    storedExpiry &&
    Date.now() < storedExpiry - 60_000
  ) {
    cachedToken = storedToken;
    tokenExpiresAt = storedExpiry;
    return storedToken;
  }

  // TODO: Use real Mappls Atlas client credentials from .env
  const clientId = Config.MAPPLS_ATLAS_CLIENT_ID ?? '';
  const clientSecret = Config.MAPPLS_ATLAS_CLIENT_SECRET ?? '';

  if (!clientId || !clientSecret || clientId.startsWith('YOUR_')) {
    // MOCK FALLBACK — return a dummy token for UI review
    console.warn('[MapplsService] Using mock access token (no real credentials)');
    return 'MOCK_ACCESS_TOKEN';
  }

  const params = new URLSearchParams({
    grant_type: 'client_credentials',
    client_id: clientId,
    client_secret: clientSecret,
  });

  const response = await fetch(API_BASE_URLS.ATLAS_TOKEN, {
    method: 'POST',
    headers: {'Content-Type': 'application/x-www-form-urlencoded'},
    body: params.toString(),
  });

  if (!response.ok) {
    const err: ApiError = {
      code: response.status,
      message: `Token fetch failed: ${response.statusText}`,
    };
    throw err;
  }

  const json: AccessTokenResponse = await response.json();
  cachedToken = json.access_token;
  tokenExpiresAt = Date.now() + json.expires_in * 1000;

  await setStorageItem(STORAGE_KEYS.ACCESS_TOKEN, cachedToken);
  await setStorageItem(STORAGE_KEYS.ACCESS_TOKEN_EXPIRY, tokenExpiresAt);

  return cachedToken;
}

// ─── Places Search ────────────────────────────────────────────────────────────

/** Mock places data for UI review without real API keys */
const MOCK_PLACES: PlaceResult[] = [
  {
    eLoc: 'MOCK001',
    placeName: 'India Gate',
    placeAddress: 'Rajpath, India Gate, New Delhi, Delhi 110001',
    latitude: 28.6129,
    longitude: 77.2295,
    distance: 1200,
    type: 'landmark',
  },
  {
    eLoc: 'MOCK002',
    placeName: 'Connaught Place',
    placeAddress: 'Connaught Place, New Delhi, Delhi 110001',
    latitude: 28.6315,
    longitude: 77.2167,
    distance: 2300,
    type: 'locality',
  },
  {
    eLoc: 'MOCK003',
    placeName: 'Humayun\'s Tomb',
    placeAddress: 'Mathura Road, Nizamuddin, New Delhi, Delhi 110003',
    latitude: 28.5933,
    longitude: 77.2507,
    distance: 4500,
    type: 'landmark',
  },
  {
    eLoc: 'MOCK004',
    placeName: 'Lodi Garden',
    placeAddress: 'Lodi Rd, New Delhi, Delhi 110003',
    latitude: 28.5931,
    longitude: 77.2187,
    distance: 3200,
    type: 'park',
  },
  {
    eLoc: 'MOCK005',
    placeName: 'Qutub Minar',
    placeAddress: 'Mehrauli, New Delhi, Delhi 110030',
    latitude: 28.5244,
    longitude: 77.1855,
    distance: 10500,
    type: 'landmark',
  },
];

/**
 * Searches for places using Mappls Autosuggest API.
 * Falls back to mock data when API credentials are not configured.
 *
 * @param query - Search query string
 * @param near - Optional coordinates to bias results (user location)
 * @returns Array of PlaceResult objects
 */
export async function searchPlaces(
  query: string,
  near?: Coordinates,
): Promise<PlaceResult[]> {
  if (!query || query.trim().length < 2) return [];

  try {
    const token = await getAccessToken();

    // MOCK FALLBACK for UI review
    if (token === 'MOCK_ACCESS_TOKEN') {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 400));
      return MOCK_PLACES.filter(p =>
        p.placeName.toLowerCase().includes(query.toLowerCase()) ||
        p.placeAddress.toLowerCase().includes(query.toLowerCase()),
      );
    }

    // TODO: Production — call real Mappls Autosuggest API
    const params = new URLSearchParams({
      query: query.trim(),
      region: 'IND',
      ...(near
        ? {location: `${near.latitude},${near.longitude}`}
        : {}),
    });

    const response = await fetch(
      `${API_BASE_URLS.AUTOSUGGEST}?${params.toString()}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      },
    );

    if (!response.ok) {
      throw new Error(`Autosuggest API error: ${response.status}`);
    }

    const data: MapplsAutosuggestResponse = await response.json();
    const suggestions = [
      ...(data.suggestedLocations ?? []),
      ...(data.userAddedLocations ?? []),
    ];

    return suggestions.map(s => ({
      eLoc: s.eLoc,
      placeName: s.placeName,
      placeAddress: s.placeAddress,
      latitude: s.latitude,
      longitude: s.longitude,
      distance: s.distance,
      type: s.type,
    }));
  } catch (err) {
    console.warn('[MapplsService] searchPlaces error:', err);
    // Return mock results as graceful degradation
    return MOCK_PLACES.slice(0, 3);
  }
}

// ─── Directions / Route ───────────────────────────────────────────────────────

/** Mock route data for UI review without real API keys */
function buildMockRoute(
  origin: Coordinates,
  destination: Coordinates,
): RouteData {
  // Build a simple polyline between origin and destination via a midpoint
  const midLat = (origin.latitude + destination.latitude) / 2;
  const midLng = (origin.longitude + destination.longitude) / 2 + 0.01;

  const steps: RouteStep[] = [
    {
      index: 0,
      streetName: 'Current Location',
      instruction: 'Start heading north on Rajpath',
      distance: 450,
      duration: 90,
      turnType: 'start',
      startCoords: origin,
      endCoords: {latitude: origin.latitude + 0.004, longitude: origin.longitude},
    },
    {
      index: 1,
      streetName: 'Rajpath',
      instruction: 'Turn right onto Rajpath',
      distance: 900,
      duration: 180,
      turnType: 'turn-right',
      startCoords: {latitude: origin.latitude + 0.004, longitude: origin.longitude},
      endCoords: {latitude: midLat, longitude: midLng},
    },
    {
      index: 2,
      streetName: 'Janpath',
      instruction: 'Continue straight on Janpath',
      distance: 1200,
      duration: 240,
      turnType: 'straight',
      startCoords: {latitude: midLat, longitude: midLng},
      endCoords: {latitude: midLat + 0.005, longitude: midLng + 0.005},
    },
    {
      index: 3,
      streetName: 'Destination Road',
      instruction: 'Turn left towards destination',
      distance: 300,
      duration: 60,
      turnType: 'turn-left',
      startCoords: {latitude: midLat + 0.005, longitude: midLng + 0.005},
      endCoords: destination,
    },
    {
      index: 4,
      streetName: '',
      instruction: 'You have arrived at your destination',
      distance: 0,
      duration: 0,
      turnType: 'destination',
      startCoords: destination,
      endCoords: destination,
    },
  ];

  return {
    totalDistance: 2850,
    totalDuration: 570,
    polylineCoords: [
      origin,
      {latitude: origin.latitude + 0.004, longitude: origin.longitude},
      {latitude: midLat, longitude: midLng},
      {latitude: midLat + 0.005, longitude: midLng + 0.005},
      destination,
    ],
    steps,
    origin,
    destination,
  };
}

/**
 * Fetches turn-by-turn directions between two coordinates.
 * Falls back to mock route data when API credentials are not configured.
 *
 * @param origin - Starting coordinates (user's location)
 * @param destination - Destination coordinates
 * @returns Full RouteData including polyline and steps
 */
export async function getDirections(
  origin: Coordinates,
  destination: Coordinates,
): Promise<RouteData> {
  try {
    const token = await getAccessToken();

    // MOCK FALLBACK for UI review
    if (token === 'MOCK_ACCESS_TOKEN') {
      await new Promise(r => setTimeout(r, 600));
      return buildMockRoute(origin, destination);
    }

    // TODO: Production — call real Mappls Directions API
    const restApiKey = Config.MAPPLS_REST_API_KEY ?? '';
    const url = `${API_BASE_URLS.DIRECTIONS}/${restApiKey}/route_adv/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&alternatives=false&steps=true&geometries=geojson`;

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Directions API error: ${response.status}`);
    }

    // TODO: Parse actual Mappls directions response format
    // The real response structure differs from the mock — adapt parsing here
    const data = await response.json();
    console.log('[MapplsService] Directions raw response:', data);

    // For now, return mock while real parsing is implemented
    return buildMockRoute(origin, destination);
  } catch (err) {
    console.warn('[MapplsService] getDirections error:', err);
    return buildMockRoute(origin, destination);
  }
}
