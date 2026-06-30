/**
 * @file SearchBar component
 * Debounced search input that queries Mappls Autosuggest API.
 * Displays dropdown results with empty/error/no-results states.
 */

import React, {useCallback, useEffect, useRef} from 'react';
import {
  ActivityIndicator,
  FlatList,
  ListRenderItemInfo,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSearchStore} from '../../store/useSearchStore';
import {useLocationStore} from '../../store/useLocationStore';
import {useDebounce} from '../../hooks/useDebounce';
import {searchPlaces} from '../../services/mapplsService';
import {setStorageItem} from '../../utils/storage';
import {STORAGE_KEYS, COLORS, FONT_SIZES, SPACING, RADIUS, SEARCH_CONFIG} from '../../constants';
import {formatDistance} from '../../utils/geo';
import EmptyState from '../EmptyState';
import {SearchListSkeleton} from '../SkeletonLoader';
import RecentSearches from '../RecentSearches';
import type {PlaceResult} from '../../types';

interface SearchBarProps {
  onPlaceSelected: (place: PlaceResult) => void;
}

function ResultItem({
  item,
  onPress,
}: {
  item: PlaceResult;
  onPress: (item: PlaceResult) => void;
}) {
  return (
    <TouchableOpacity
      style={styles.resultItem}
      onPress={() => onPress(item)}
      activeOpacity={0.75}>
      <View style={styles.resultIcon}>
        <Text style={styles.resultIconText}>
          {item.type === 'landmark' ? '🏛️' : item.type === 'park' ? '🌳' : '📍'}
        </Text>
      </View>
      <View style={styles.resultContent}>
        <Text style={styles.resultName} numberOfLines={1}>
          {item.placeName}
        </Text>
        <Text style={styles.resultAddress} numberOfLines={1}>
          {item.placeAddress}
        </Text>
      </View>
      {item.distance !== undefined && (
        <Text style={styles.resultDistance}>
          {formatDistance(item.distance)}
        </Text>
      )}
    </TouchableOpacity>
  );
}

/**
 * Search bar with autosuggest dropdown and recent searches.
 */
export default function SearchBar({onPlaceSelected}: SearchBarProps) {
  const inputRef = useRef<TextInput>(null);
  const {
    query,
    results,
    recentSearches,
    isLoading,
    error,
    isExpanded,
    setQuery,
    setResults,
    setRecentSearches,
    setLoading,
    setError,
    setExpanded,
    addRecentSearch,
    clearResults,
  } = useSearchStore();
  const {currentLocation} = useLocationStore();
  const debouncedQuery = useDebounce(query, SEARCH_CONFIG.DEBOUNCE_DELAY_MS);

  // Load recent searches from store (populated by useLocation on mount)
  useEffect(() => {
    // Recent searches are managed in useSearchStore; load from storage once
    (async () => {
      const {getStorageItem} = await import('../../utils/storage');
      const stored = await getStorageItem<PlaceResult[]>(
        STORAGE_KEYS.RECENT_SEARCHES,
      );
      if (stored) setRecentSearches(stored);
    })();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Run search when debounced query changes
  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < SEARCH_CONFIG.MIN_QUERY_LENGTH) {
      setResults([]);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    searchPlaces(debouncedQuery, currentLocation ?? undefined)
      .then(res => {
        if (!cancelled) setResults(res);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError('Search failed. Please try again.');
          console.warn('[SearchBar] search error:', err);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, currentLocation, setResults, setLoading, setError]);

  const handleSelectPlace = useCallback(
    async (place: PlaceResult) => {
      addRecentSearch(place);
      const updated = useSearchStore.getState().recentSearches;
      await setStorageItem(STORAGE_KEYS.RECENT_SEARCHES, updated);
      setExpanded(false);
      clearResults();
      onPlaceSelected(place);
    },
    [addRecentSearch, clearResults, onPlaceSelected, setExpanded],
  );

  const handleClear = useCallback(() => {
    setQuery('');
    clearResults();
    setExpanded(false);
    inputRef.current?.blur();
  }, [setQuery, clearResults, setExpanded]);

  const showDropdown = isExpanded && (
    isLoading ||
    error !== null ||
    results.length > 0 ||
    (query.length === 0 && recentSearches.length > 0)
  );

  const renderResult = useCallback(
    ({item}: ListRenderItemInfo<PlaceResult>) => (
      <ResultItem item={item} onPress={handleSelectPlace} />
    ),
    [handleSelectPlace],
  );

  return (
    <View style={styles.container}>
      {/* Input row */}
      <View style={[styles.inputRow, isExpanded && styles.inputRowExpanded]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Search for places..."
          placeholderTextColor={COLORS.TEXT_MUTED}
          value={query}
          onChangeText={text => {
            setQuery(text);
            setExpanded(true);
          }}
          onFocus={() => setExpanded(true)}
          returnKeyType="search"
          autoCorrect={false}
          autoCapitalize="none"
          accessibilityLabel="Place search input"
          accessibilityHint="Type to search for places on the map"
        />
        {isLoading ? (
          <ActivityIndicator size="small" color={COLORS.PRIMARY} />
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={handleClear} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Text style={styles.clearBtn}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Dropdown */}
      {showDropdown && (
        <View style={styles.dropdown}>
          {/* Recent searches when no query */}
          {query.length === 0 && recentSearches.length > 0 && (
            <RecentSearches
              onSelect={place => {
                setQuery(place.placeName);
                handleSelectPlace(place);
              }}
            />
          )}

          {/* Skeleton while loading */}
          {isLoading && query.length > 0 && <SearchListSkeleton />}

          {/* Error state */}
          {error && !isLoading && (
            <EmptyState
              icon="⚠️"
              title="Search failed"
              description={error}
              actionLabel="Retry"
              onAction={() => setQuery(debouncedQuery + ' ')}
              style={styles.emptyState}
            />
          )}

          {/* No results */}
          {!isLoading && !error && query.length >= SEARCH_CONFIG.MIN_QUERY_LENGTH && results.length === 0 && (
            <EmptyState
              icon="🔭"
              title="No places found"
              description={`No results for "${query}"`}
              style={styles.emptyState}
            />
          )}

          {/* Results list */}
          {!isLoading && results.length > 0 && (
            <FlatList
              data={results}
              renderItem={renderResult}
              keyExtractor={item => item.eLoc}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              style={styles.resultsList}
            />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: SPACING.XL + 8,
    left: SPACING.MD,
    right: SPACING.MD,
    zIndex: 100,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.BG_CARD,
    borderRadius: RADIUS.LG,
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM + 2,
    gap: SPACING.SM,
    borderWidth: 1,
    borderColor: COLORS.BORDER,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  inputRowExpanded: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    borderColor: COLORS.PRIMARY,
  },
  searchIcon: {
    fontSize: 16,
  },
  input: {
    flex: 1,
    fontSize: FONT_SIZES.MD,
    color: COLORS.TEXT_PRIMARY,
    paddingVertical: 0,
  },
  clearBtn: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_MUTED,
    fontWeight: '600',
  },
  dropdown: {
    backgroundColor: COLORS.BG_CARD,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: COLORS.PRIMARY,
    borderBottomLeftRadius: RADIUS.LG,
    borderBottomRightRadius: RADIUS.LG,
    overflow: 'hidden',
    maxHeight: 360,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 10,
  },
  resultsList: {
    maxHeight: 320,
  },
  resultItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM + 4,
    gap: SPACING.SM,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.BORDER,
  },
  resultIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.SM,
    backgroundColor: COLORS.BG_SURFACE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultIconText: {
    fontSize: 18,
  },
  resultContent: {
    flex: 1,
  },
  resultName: {
    fontSize: FONT_SIZES.SM,
    fontWeight: '600',
    color: COLORS.TEXT_PRIMARY,
    marginBottom: 2,
  },
  resultAddress: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.TEXT_MUTED,
  },
  resultDistance: {
    fontSize: FONT_SIZES.XS,
    color: COLORS.PRIMARY,
    fontWeight: '500',
  },
  emptyState: {
    paddingVertical: SPACING.LG,
  },
});
