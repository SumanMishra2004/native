/**
 * @file Global TypeScript types for NaviOnboard
 */

// ─── Coordinates ────────────────────────────────────────────────────────────

/** Geographic coordinate pair */
export interface Coordinates {
  latitude: number;
  longitude: number;
}

// ─── Permission ──────────────────────────────────────────────────────────────

/** Location permission status values */
export type PermissionStatus =
  | 'undetermined'
  | 'granted'
  | 'denied'
  | 'blocked'
  | 'limited';

// ─── Onboarding ──────────────────────────────────────────────────────────────

/** Data shape for a single onboarding carousel slide */
export interface OnboardingSlide {
  id: string;
  icon: string;
  title: string;
  description: string;
  accentColor: string;
}

// ─── Places / Search ─────────────────────────────────────────────────────────

/** A single place result from Mappls Autosuggest API */
export interface PlaceResult {
  /** Unique identifier from Mappls eLoc */
  eLoc: string;
  /** Display name of the place */
  placeName: string;
  /** Full formatted address */
  placeAddress: string;
  /** Distance from current location in meters */
  distance?: number;
  /** Latitude of the place */
  latitude: number;
  /** Longitude of the place */
  longitude: number;
  /** Optional type/category of the place */
  type?: string;
  /** Timestamp when this result was saved (for recent searches) */
  savedAt?: number;
}

// ─── Route / Navigation ──────────────────────────────────────────────────────

/** Turn type enum for navigation instructions */
export type TurnType =
  | 'straight'
  | 'turn-left'
  | 'turn-right'
  | 'slight-left'
  | 'slight-right'
  | 'u-turn'
  | 'roundabout'
  | 'destination'
  | 'start';

/** A single step in a turn-by-turn route */
export interface RouteStep {
  /** Step index */
  index: number;
  /** Street or road name */
  streetName: string;
  /** Human-readable instruction */
  instruction: string;
  /** Distance for this step in meters */
  distance: number;
  /** Duration for this step in seconds */
  duration: number;
  /** Turn type */
  turnType: TurnType;
  /** Coordinates at the start of this step */
  startCoords: Coordinates;
  /** Coordinates at the end of this step */
  endCoords: Coordinates;
}

/** Full route data returned from Mappls Directions API */
export interface RouteData {
  /** Total distance in meters */
  totalDistance: number;
  /** Total duration in seconds */
  totalDuration: number;
  /** Array of polyline coordinate points */
  polylineCoords: Coordinates[];
  /** Turn-by-turn steps */
  steps: RouteStep[];
  /** Origin coordinates */
  origin: Coordinates;
  /** Destination coordinates */
  destination: Coordinates;
}

// ─── API ─────────────────────────────────────────────────────────────────────

/** Standard API error shape */
export interface ApiError {
  code: number;
  message: string;
}

/** Generic API response wrapper */
export interface ApiResponse<T> {
  data: T | null;
  error: ApiError | null;
  isLoading: boolean;
}

/** Mappls OAuth2 token response */
export interface AccessTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

/** Raw Mappls Autosuggest API response suggestion item */
export interface MapplsSuggestion {
  eLoc: string;
  placeName: string;
  placeAddress: string;
  distance?: number;
  latitude: number;
  longitude: number;
  type?: string;
}

/** Mappls Autosuggest API response */
export interface MapplsAutosuggestResponse {
  suggestedLocations?: MapplsSuggestion[];
  userAddedLocations?: MapplsSuggestion[];
}
