// Mock React Native minimal surface for Node unit tests
jest.mock('react-native', () => ({
  Platform: { OS: 'android', select: (obj: Record<string, unknown>) => obj.android ?? obj.default },
  View: 'View',
  Text: 'Text',
  Pressable: 'Pressable',
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async () => null),
    setItem: jest.fn(async () => undefined),
    removeItem: jest.fn(async () => undefined),
    clear: jest.fn(async () => undefined),
    getAllKeys: jest.fn(async () => []),
  },
}));

// Mock react-native-blob-util native module
jest.mock('react-native-blob-util', () => ({
  __esModule: true,
  default: {
    fs: {
      dirs: { CacheDir: '/mock-cache' },
      exists: jest.fn(async () => false),
      mkdir: jest.fn(async () => undefined),
      stat: jest.fn(async () => ({ size: '1024' })),
      lstat: jest.fn(async () => []),
      readFile: jest.fn(async () => 'JVBERi0xLjQK'),
      mv: jest.fn(async () => undefined),
      unlink: jest.fn(async () => undefined),
    },
    config: jest.fn(() => ({
      fetch: jest.fn(() => {
        const promise: Promise<{ info: () => { status: number } }> & {
          progress?: jest.Mock;
          cancel?: jest.Mock;
        } = Promise.resolve({ info: () => ({ status: 200 }) });
        promise.progress = jest.fn(() => promise);
        promise.cancel = jest.fn();
        return promise;
      }),
    })),
  },
}));

// Mock react-native-pdf native component
jest.mock('react-native-pdf', () => {
  const React = require('react');
  const { View } = require('react-native');
  return React.forwardRef(function MockPdf(props: Record<string, unknown>, _ref: unknown) {
    return React.createElement(View, { testID: 'mock-native-pdf', ...props });
  });
});

// Mock expo-audio
jest.mock('expo-audio', () => ({
  createAudioPlayer: jest.fn(() => ({
    play: jest.fn(),
    pause: jest.fn(),
    remove: jest.fn(),
    seekTo: jest.fn(async () => undefined),
    setPlaybackRate: jest.fn(),
    setActiveForLockScreen: jest.fn(),
    addListener: jest.fn(() => ({ remove: jest.fn() })),
  })),
  setAudioModeAsync: jest.fn(async () => undefined),
}));

// Mock expo-secure-store
jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async () => null),
  setItemAsync: jest.fn(async () => undefined),
  deleteItemAsync: jest.fn(async () => undefined),
}));

// Mock expo-router
const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  canGoBack: jest.fn(() => true),
};

jest.mock('expo-router', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/C1',
  useLocalSearchParams: () => ({}),
  Link: ({ children }: { children: unknown }) => children,
}));

// Export helper if needed in tests
(globalThis as Record<string, unknown>).__mockRouter = mockRouter;
