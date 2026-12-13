import AsyncStorage from '@react-native-async-storage/async-storage';

/** Small typed wrapper around on-device key/value storage. */
export const storage = {
  async getFlag(key: string): Promise<boolean> {
    try {
      return (await AsyncStorage.getItem(key)) === 'true';
    } catch {
      return false;
    }
  },
  async setFlag(key: string, value: boolean): Promise<void> {
    await AsyncStorage.setItem(key, value ? 'true' : 'false');
  },
};
