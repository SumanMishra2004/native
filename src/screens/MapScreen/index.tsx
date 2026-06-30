/**
 * @file MapScreen
 * Main map screen with Mappls MapView, user location marker, search,
 * destination marker, route polyline, and route info bottom sheet.
 *
 * NOTE: This screen requires the Mappls native SDK to be properly configured.
 * In the absence of a real SDK setup, the MapView is stubbed with a placeholder
 * that displays mock UI for review purposes.
 *
 * TODO: Once SDK config files are placed per README instructions, uncomment the
 * real MapplsGL.MapView implementation below.
 */

import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';
import {useLocationStore} from '../../store/useLocationStore';
import {useRouteStore} from '../../store/useRouteStore';
import {useSearchStore} from '../../store/useSearchStore';
import {useAppStore} from '../../store/useAppStore';
import {useLocation} from '../../hooks/useLocation';
import {getDirections} from '../../services/mapplsService';
import {setStorageItem} from '../../utils/storage';
import {
  COLORS,
  DEFAULT_MAP_CENTER,
  FONT_SIZES,
  SPACING,
  RADIUS,
  STORAGE_KEYS,
} from '../../constants';
import SearchBar from '../../components/SearchBar';
import RouteInfoCard from '../../components/RouteInfoCard';
import OfflineBadge from '../../components/OfflineBadge';
import EmptyState from '../../components/EmptyState';
import type {PlaceResult} from '../../types';
import type {MapScreenNavProp} from '../../navigation/types';

/**
 * Stub map view for UI review without native SDK.
 * Replace with MapplsGL.MapView when SDK is configured.
 */
function StubMapView({
  hasRoute,
  selectedPlace,
}: {
  hasRoute: boolean;
  selectedPlace: PlaceResult | null;
}) {
  const {currentLocation} = useLocationStore();

  return (
    <View style={styles.stubMap}>
      <View style={styles.stubMapGrid}>
        {Array.from({length: 20}).map((_, i) => (
          <View key={i} style={styles.stubGridLine} />
        ))}
      </View>
      <View style={styles.stubMapContent}>
        <Text style={styles.stubMapEmoji}>🗺️</Text>
        <Text style={styles.stubMapTitle}>Mappls Map View</Text>
        <Text style={styles.stubMapSub}>
          {currentLocation
            ? `📍 ${currentLocation.latitude.toFixed(4)}, ${currentLocation.longitude.toFixed(4)}`
            : 'Location not available'}
        </Text>
        {selectedPlace && (
          <Text style={styles.stubMapDest}>
            🏁 Destination: {selectedPlace.placeName}
          </Text>
        )}
        {hasRoute && (
          <View style={styles.stubRouteChip}>
            <Text style={styles.stubRouteChipText}>🛣️ Route Active</Text>
          </View>
        )}
        <Text style={styles.stubNote}>
          Configure Mappls SDK to see the live map.{'\n'}See README for setup instructions.
        </Text>
      </View>

      {/* TODO: Replace StubMapView with the following when SDK is configured:
       *
       * import MapplsGL from 'mappls-map-react-native';
       *
       * <MapplsGL.MapView style={{flex: 1}} ref={mapRef}>
       *   <MapplsGL.Camera
       *     zoomLevel={13}
       *     centerCoordinate={[currentLocation.longitude, currentLocation.latitude]}
       *     animationMode="flyTo"
       *     animationDuration={800}
       *   />
       *   {currentLocation && (
       *     <MapplsGL.PointAnnotation
       *       id="user-location"
       *       coordinate={[currentLocation.longitude, currentLocation.latitude]}>
       *       <View style={styles.userMarker}>
       *         <View style={styles.userMarkerDot} />
       *       </View>
       *     </MapplsGL.PointAnnotation>
       *   )}
       *   {selectedPlace && (
       *     <MapplsGL.PointAnnotation
       *       id="destination"
       *       coordinate={[selectedPlace.longitude, selectedPlace.latitude]}>
       *       <Text style={{fontSize: 32}}>📍</Text>
       *     </MapplsGL.PointAnnotation>
       *   )}
       *   {routeData && (
       *     <MapplsGL.ShapeSource
       *       id="route-source"
       *       shape={{
       *         type: 'Feature',
       *         geometry: {
       *           type: 'LineString',
       *           coordinates: routeData.polylineCoords.map(c => [c.longitude, c.latitude]),
       *         },
       *       }}>
       *       <MapplsGL.LineLayer
       *         id="route-line"
       *         style={{lineColor: COLORS.ROUTE_LINE, lineWidth: 5, lineOpacity: 0.9}}
       *       />
       *     </MapplsGL.ShapeSource>
       *   )}
       * </MapplsGL.MapView>
       */}
    </View>
  );
}

export default function MapScreen() {
  const navigation = useNavigation<MapScreenNavProp>();
  const insets = useSafeAreaInsets();
  const {currentLocation, isLoading: locationLoading, error: locationError} =
    useLocationStore();
  const {routeData, setRouteData, setLoading: setRouteLoading, setError: setRouteError, clearRoute} =
    useRouteStore();
  const {selectedPlace, setSelectedPlace, clearSelectedPlace} = useSearchStore();
  const {isOffline} = useAppStore();
  const {startLocationWatch, getCurrentPosition, checkPermission} = useLocation();

  const recenterScale = useRef(new Animated.Value(1)).current;
  const [isRouteLoading, setIsRouteLoading] = useState(false);

  // Start location watching on mount
  useEffect(() => {
    checkPermission().then(status => {
      if (status === 'granted') {
        startLocationWatch();
        getCurrentPosition();
      }
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch route when a place is selected
  useEffect(() => {
    if (!selectedPlace || !currentLocation) return;

    setIsRouteLoading(true);
    setRouteLoading(true);

    const destination = {
      latitude: selectedPlace.latitude,
      longitude: selectedPlace.longitude,
    };

    getDirections(currentLocation, destination)
      .then(route => {
        setRouteData(route);
        // Cache last route for offline use
        setStorageItem(STORAGE_KEYS.LAST_ROUTE, route);
      })
      .catch((err: unknown) => {
        setRouteError('Could not fetch route. Please try again.');
        console.warn('[MapScreen] route fetch error:', err);
      })
      .finally(() => {
        setIsRouteLoading(false);
        setRouteLoading(false);
      });
  }, [selectedPlace, currentLocation, setRouteData, setRouteLoading, setRouteError]);

  const handleRecenter = useCallback(() => {
    Animated.sequence([
      Animated.timing(recenterScale, {
        toValue: 0.85,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(recenterScale, {
        toValue: 1,
        tension: 80,
        friction: 5,
        useNativeDriver: true,
      }),
    ]).start();
    getCurrentPosition();
  }, [getCurrentPosition, recenterScale]);

  const handleStartNavigation = useCallback(() => {
    navigation.navigate('TurnByTurn');
  }, [navigation]);

  const handleDismissRoute = useCallback(() => {
    clearRoute();
    clearSelectedPlace();
    setSelectedPlace(null);
  }, [clearRoute, clearSelectedPlace, setSelectedPlace]);

  const handlePlaceSelected = useCallback(
    (place: PlaceResult) => {
      setSelectedPlace(place);
    },
    [setSelectedPlace],
  );

  // Load cached route when offline
  useEffect(() => {
    if (isOffline && !routeData) {
      import('../../utils/storage').then(({getStorageItem}) => {
        getStorageItem(STORAGE_KEYS.LAST_ROUTE).then(cached => {
          if (cached) setRouteData(cached as typeof routeData);
        });
      });
    }
  }, [isOffline, routeData, setRouteData]);

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Offline badge */}
      <OfflineBadge />

      {/* Map View */}
      {locationError && !currentLocation ? (
        <EmptyState
          icon="📡"
          title="Location Unavailable"
          description={locationError}
          actionLabel="Retry"
          onAction={getCurrentPosition}
          style={styles.locationError}
        />
      ) : (
        <StubMapView
          hasRoute={routeData !== null || isRouteLoading}
          selectedPlace={selectedPlace}
        />
      )}

      {/* Location loading overlay */}
      {locationLoading && !currentLocation && (
        <View style={styles.locationLoadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.PRIMARY} />
          <Text style={styles.locationLoadingText}>Getting your location...</Text>
        </View>
      )}

      {/* Search bar */}
      <SearchBar onPlaceSelected={handlePlaceSelected} />

      {/* Recenter FAB */}
      <Animated.View
        style={[
          styles.recenterFab,
          {
            bottom: routeData
              ? 200 + insets.bottom
              : 80 + insets.bottom,
            transform: [{scale: recenterScale}],
          },
        ]}>
        <TouchableOpacity
          style={styles.recenterButton}
          onPress={handleRecenter}
          activeOpacity={0.85}
          accessibilityLabel="Recenter map on my location">
          <Text style={styles.recenterIcon}>🎯</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Route info card */}
      <RouteInfoCard
        onStartNavigation={handleStartNavigation}
        onDismiss={handleDismissRoute}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.BG_DARK,
  },
  stubMap: {
    flex: 1,
    backgroundColor: '#111122',
    overflow: 'hidden',
  },
  stubMapGrid: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.08,
  },
  stubGridLine: {
    height: 1,
    backgroundColor: COLORS.PRIMARY,
    marginBottom: 24,
  },
  stubMapContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.SM,
  },
  stubMapEmoji: {
    fontSize: 72,
    marginBottom: SPACING.SM,
  },
  stubMapTitle: {
    fontSize: FONT_SIZES.XXL,
    fontWeight: '700',
    color: COLORS.TEXT_PRIMARY,
  },
  stubMapSub: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_SECONDARY,
  },
  stubMapDest: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.SECONDARY,
    fontWeight: '600',
  },
  stubRouteChip: {
    backgroundColor: COLORS.PRIMARY + '33',
    borderRadius: RADIUS.FULL,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.XS,
    borderWidth: 1,
    borderColor: COLORS.PRIMARY + '66',
  },
  stubRouteChipText: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.PRIMARY,
    fontWeight: '600',
  },
  stubNote: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
    textAlign: 'center',
    marginTop: SPACING.SM,
    lineHeight: 18,
  },
  locationError: {
    flex: 1,
  },
  locationLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.OVERLAY,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.MD,
  },
  locationLoadingText: {
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_SECONDARY,
  },
  recenterFab: {
    position: 'absolute',
    right: SPACING.MD,
  },
  recenterButton: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.FULL,
    backgroundColor: COLORS.BG_CARD,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  recenterIcon: {
    fontSize: 22,
  },
  // User/destination markers (used when real MapplsGL is integrated)
  userMarker: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.USER_MARKER + '33',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.USER_MARKER,
  },
  userMarkerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.USER_MARKER,
  },
});
