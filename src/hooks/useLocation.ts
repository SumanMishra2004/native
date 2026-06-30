/**
 * @file useLocation hook
 * Requests location permissions and watches the user's GPS position.
 * Updates useLocationStore with location data and permission status.
 */

import {useEffect, useCallback} from 'react';
import {Platform, Linking} from 'react-native';
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from 'react-native-permissions';
import Geolocation from '@react-native-community/geolocation';
import {useLocationStore} from '../store/useLocationStore';
import type {PermissionStatus} from '../types';

const LOCATION_PERMISSION =
  Platform.OS === 'ios'
    ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
    : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;

/**
 * Maps react-native-permissions result to our PermissionStatus union type.
 */
function mapPermissionResult(result: string): PermissionStatus {
  switch (result) {
    case RESULTS.GRANTED:
    case RESULTS.LIMITED:
      return 'granted';
    case RESULTS.DENIED:
      return 'denied';
    case RESULTS.BLOCKED:
    case RESULTS.UNAVAILABLE:
      return 'blocked';
    default:
      return 'undetermined';
  }
}

/**
 * Hook that manages location permission request and GPS watching.
 * Call at screen level for the Map screen and Permission screen.
 *
 * @returns object with helper functions
 */
export function useLocation() {
  const {
    setLocation,
    setPermissionStatus,
    setLoading,
    setError,
    setWatching,
    permissionStatus,
    isWatching,
  } = useLocationStore();

  /** Check current permission without prompting */
  const checkPermission = useCallback(async (): Promise<PermissionStatus> => {
    try {
      const result = await check(LOCATION_PERMISSION);
      const status = mapPermissionResult(result);
      setPermissionStatus(status);
      return status;
    } catch {
      return 'undetermined';
    }
  }, [setPermissionStatus]);

  /** Request permission from the user */
  const requestPermission = useCallback(async (): Promise<PermissionStatus> => {
    try {
      const result = await request(LOCATION_PERMISSION);
      const status = mapPermissionResult(result);
      setPermissionStatus(status);
      return status;
    } catch {
      setPermissionStatus('denied');
      return 'denied';
    }
  }, [setPermissionStatus]);

  /** Open device settings so user can manually enable location */
  const openLocationSettings = useCallback(() => {
    if (Platform.OS === 'ios') {
      Linking.openURL('app-settings:');
    } else {
      openSettings().catch(() => Linking.openSettings());
    }
  }, []);

  /** Start watching GPS position */
  const startLocationWatch = useCallback(() => {
    if (isWatching) return;

    setLoading(true);
    setWatching(true);

    const watchId = Geolocation.watchPosition(
      position => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLoading(false);
      },
      err => {
        setError(`Location error: ${err.message}`);
        setWatching(false);
      },
      {
        enableHighAccuracy: true,
        distanceFilter: 10,
        interval: 5000,
        fastestInterval: 2000,
      },
    );

    // Return cleanup
    return () => {
      Geolocation.clearWatch(watchId);
      setWatching(false);
    };
  }, [isWatching, setLoading, setLocation, setError, setWatching]);

  /** Get current position once */
  const getCurrentPosition = useCallback(() => {
    setLoading(true);
    Geolocation.getCurrentPosition(
      position => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLoading(false);
      },
      err => {
        setError(`Could not get location: ${err.message}`);
      },
      {enableHighAccuracy: true, timeout: 15000, maximumAge: 10000},
    );
  }, [setLoading, setLocation, setError]);

  return {
    checkPermission,
    requestPermission,
    openLocationSettings,
    startLocationWatch,
    getCurrentPosition,
    permissionStatus,
  };
}
