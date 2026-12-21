# React Native Performance Audit

**Status:** FIXED / PASS (static review)

## Fixes Applied
- **FIXED** — `src/stores/audioPlayerStore.ts`: added monotonic `loadSequence` guard across `loadAndPlay()` and `stop()` to prevent orphaned `AudioPlayer` instances and stale player overwrite leaks during rapid track switching or logout mid-load.
- **FIXED** — `src/features/media/VideoPlayerScreen.tsx`: moved `playbackRate` into `playbackRateRef` inside the `timeUpdate` listener `useEffect` so cycling playback speed no longer tears down listeners and triggers an unnecessary progress POST request.
- **FIXED** — `src/features/auth/screens/ResetPasswordScreen.tsx`: added cleanup for the post-reset redirect `setTimeout` to prevent memory leaks/state navigation after unmount.

## Verified Patterns
- `NotificationCenterScreen.tsx` uses `FlatList` with `keyExtractor` and paginated `onEndReached`.
- `AudioLessonsScreen.tsx`, `ClassesLibraryScreen.tsx`, `CurrentAffairsScreen.tsx`, and `DoubtForumScreen.tsx` debounce search queries (200–250ms) and clear timers on unmount.
- `audioPlayerStore.ts` throttles progress syncs to once every 10s and cleanly removes listeners/player instances on track switch or stop.
- `reverbClient.ts` uses exponential backoff (capped at 30s) and cleans up ping/reconnect timers on disconnect.
