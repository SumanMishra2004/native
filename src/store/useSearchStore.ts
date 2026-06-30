/**
 * @file Search Zustand store
 * Manages search query, results, recent searches, and selected place.
 */

import {create} from 'zustand';
import {PlaceResult} from '../types';

interface SearchState {
  /** Current search query text */
  query: string;
  /** Search results from Mappls Autosuggest */
  results: PlaceResult[];
  /** Recently selected places (persisted) */
  recentSearches: PlaceResult[];
  /** Currently selected/active place */
  selectedPlace: PlaceResult | null;
  /** Whether search is in progress */
  isLoading: boolean;
  /** Search error message */
  error: string | null;
  /** Whether search bar is expanded */
  isExpanded: boolean;

  // ── Actions ──────────────────────────────────────────────────────────────
  setQuery: (query: string) => void;
  setResults: (results: PlaceResult[]) => void;
  setRecentSearches: (recent: PlaceResult[]) => void;
  addRecentSearch: (place: PlaceResult) => void;
  setSelectedPlace: (place: PlaceResult | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setExpanded: (expanded: boolean) => void;
  clearResults: () => void;
  clearSelectedPlace: () => void;
}

export const useSearchStore = create<SearchState>(set => ({
  query: '',
  results: [],
  recentSearches: [],
  selectedPlace: null,
  isLoading: false,
  error: null,
  isExpanded: false,

  setQuery: (query: string) => set({query}),
  setResults: (results: PlaceResult[]) =>
    set({results, isLoading: false, error: null}),
  setRecentSearches: (recentSearches: PlaceResult[]) =>
    set({recentSearches}),
  addRecentSearch: (place: PlaceResult) =>
    set(state => {
      const withTimestamp: PlaceResult = {...place, savedAt: Date.now()};
      // Remove duplicate by eLoc
      const filtered = state.recentSearches.filter(
        r => r.eLoc !== place.eLoc,
      );
      // Keep max 8 recents
      const updated = [withTimestamp, ...filtered].slice(0, 8);
      return {recentSearches: updated};
    }),
  setSelectedPlace: (selectedPlace: PlaceResult | null) =>
    set({selectedPlace}),
  setLoading: (isLoading: boolean) => set({isLoading}),
  setError: (error: string | null) => set({error, isLoading: false}),
  setExpanded: (isExpanded: boolean) => set({isExpanded}),
  clearResults: () => set({results: [], query: '', error: null}),
  clearSelectedPlace: () =>
    set({selectedPlace: null, results: [], query: ''}),
}));
