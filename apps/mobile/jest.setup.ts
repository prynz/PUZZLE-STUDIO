import { setUpTests } from 'react-native-reanimated';

setUpTests();

// Official mock: provides fixed insets so screens render without a native provider.
// eslint-disable-next-line @typescript-eslint/no-require-imports -- jest.mock factories must use require
jest.mock('react-native-safe-area-context', () => require('react-native-safe-area-context/jest/mock').default);

// Gesture Handler installs UI-runtime bindings when a GestureDetector is first used; under Jest
// Worklets runs its web shim, which throws for the UI runtime – the bindings are not needed here.
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual<object>('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));

// Sounds are decoration; tests stay silent but can assert what would play.
jest.mock('expo-audio', () => ({
  setAudioModeAsync: jest.fn(() => Promise.resolve()),
  createAudioPlayer: jest.fn(() => ({ play: jest.fn(), replace: jest.fn(), seekTo: jest.fn(() => Promise.resolve()) })),
}));

jest.mock('expo-haptics', () => ({
  ImpactFeedbackStyle: { Light: 'light' },
  NotificationFeedbackType: { Success: 'success' },
  selectionAsync: jest.fn(() => Promise.resolve()),
  impactAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
}));
