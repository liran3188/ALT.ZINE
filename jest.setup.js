/**
 * @format
 */

// Provide the in-memory AsyncStorage mock so persistence code runs under Jest.
jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
