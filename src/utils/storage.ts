/**
 * @file AsyncStorage utility helpers with JSON serialization
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Retrieves and deserializes a JSON value from AsyncStorage.
 * @param key - The storage key
 * @returns The parsed value or null if not found / on error
 */
export async function getStorageItem<T>(key: string): Promise<T | null> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

/**
 * Serializes and saves a value to AsyncStorage.
 * @param key - The storage key
 * @param value - The value to store
 */
export async function setStorageItem<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silent fail — non-critical storage errors should not crash the app
  }
}

/**
 * Removes a value from AsyncStorage.
 * @param key - The storage key to remove
 */
export async function removeStorageItem(key: string): Promise<void> {
  try {
    await AsyncStorage.removeItem(key);
  } catch {
    // Silent fail
  }
}

/**
 * Clears all NaviOnboard storage keys.
 * @param keys - Array of keys to clear
 */
export async function clearStorageItems(keys: string[]): Promise<void> {
  try {
    await AsyncStorage.multiRemove(keys);
  } catch {
    // Silent fail
  }
}
