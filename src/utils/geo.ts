/**
 * @file Geographic utility helpers
 */

import {Coordinates} from '../types';

/**
 * Calculates distance between two coordinates using Haversine formula.
 * @param from - Origin coordinates
 * @param to - Destination coordinates
 * @returns Distance in meters
 */
export function haversineDistance(from: Coordinates, to: Coordinates): number {
  const R = 6371000; // Earth radius in meters
  const φ1 = (from.latitude * Math.PI) / 180;
  const φ2 = (to.latitude * Math.PI) / 180;
  const Δφ = ((to.latitude - from.latitude) * Math.PI) / 180;
  const Δλ = ((to.longitude - from.longitude) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Formats a distance in meters to a human-readable string.
 * @param meters - Distance in meters
 * @returns Formatted string like "1.2 km" or "350 m"
 */
export function formatDistance(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.round(meters)} m`;
}

/**
 * Formats duration in seconds to a human-readable string.
 * @param seconds - Duration in seconds
 * @returns Formatted string like "5 min" or "1 hr 20 min"
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMins = minutes % 60;
  if (remainingMins === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${remainingMins} min`;
}

/**
 * Calculates a camera region that fits both origin and destination coordinates
 * with optional padding.
 * @param coord1 - First coordinate
 * @param coord2 - Second coordinate
 * @param paddingFactor - Multiplier for padding (default 1.4)
 * @returns Camera region with center and deltas
 */
export function fitBounds(
  coord1: Coordinates,
  coord2: Coordinates,
  paddingFactor = 1.4,
): {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
} {
  const minLat = Math.min(coord1.latitude, coord2.latitude);
  const maxLat = Math.max(coord1.latitude, coord2.latitude);
  const minLng = Math.min(coord1.longitude, coord2.longitude);
  const maxLng = Math.max(coord1.longitude, coord2.longitude);

  const centerLat = (minLat + maxLat) / 2;
  const centerLng = (minLng + maxLng) / 2;

  const latDelta = Math.max((maxLat - minLat) * paddingFactor, 0.01);
  const lngDelta = Math.max((maxLng - minLng) * paddingFactor, 0.01);

  return {
    latitude: centerLat,
    longitude: centerLng,
    latitudeDelta: latDelta,
    longitudeDelta: lngDelta,
  };
}

/**
 * Returns a turn direction emoji for a given turn type string.
 * @param turnType - The type of turn
 */
export function getTurnIcon(turnType: string): string {
  const icons: Record<string, string> = {
    straight: '⬆️',
    'turn-left': '⬅️',
    'turn-right': '➡️',
    'slight-left': '↖️',
    'slight-right': '↗️',
    'u-turn': '↩️',
    roundabout: '🔄',
    destination: '📍',
    start: '🟢',
  };
  return icons[turnType] ?? '⬆️';
}
