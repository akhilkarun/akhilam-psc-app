import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  AppState,
  type AppStateStatus,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  Bookmark,
  ChevronLeft,
  FileText,
  Moon,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react-native';
import Pdf from 'react-native-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorState } from '../../components/feedback/StateViews';
import { useHardwareBack } from '../../hooks/useHardwareBack';
import { AppShell } from '../../layouts/AppShell';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../theme';
import { studyMaterialsApiService } from '../pyq/services/studyMaterialsApiService';
import {
  type CancellablePdfDownload,
  startCachedPdfDownload,
} from './pdfCacheService';
import {
  getPdfReadingState,
  removePdfPageBookmark,
  savePdfLastPage,
  togglePdfPageBookmark,
} from './pdfReadingStore';

const ZOOM_STEPS = [1, 1.25, 1.5] as const;
const MIN_SCALE = 1;
const MAX_SCALE = 3;
const PILL_HIDE_DELAY_MS = 1200;

function isPasswordError(message: string): boolean {
  return /password|encrypted|decrypt/i.test(message);
}

export function InAppPdfViewerScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{
    url?: string;
    title?: string;
    noteId?: string;
    materialId?: string;
    attachmentId?: string;
    fileId?: string;
    language?: string;
    lang?: string;
    requiresAuth?: string;
  }>();
  const { colors, dark: appDark, radius } = useAppTheme();
  const accessToken = useAuthStore((state) => state.accessToken);

  const initialUrl = typeof params.url === 'string' ? params.url : '';
  const documentTitle =
    typeof params.title === 'string' && params.title.trim()
      ? params.title.trim()
      : 'Study PDF';
  const materialId =
    (typeof params.materialId === 'string' && params.materialId) ||
    (typeof params.noteId === 'string' && params.noteId) ||
    undefined;
  const attachmentId =
    (typeof params.attachmentId === 'string' && params.attachmentId) ||
    (typeof params.fileId === 'string' && params.fileId) ||
    materialId ||
    initialUrl;
  const langRaw =
    (typeof params.language === 'string' && params.language) ||
    (typeof params.lang === 'string' && params.lang) ||
    '';
  const langBadge = langRaw ? langRaw.toUpperCase() : '';
  const requiresAuth = params.requiresAuth === '1';

  const pdfRef = useRef<{ setPage: (page: number) => void } | null>(null);
  const activeDownloadRef = useRef<CancellablePdfDownload | null>(null);
  const currentPageRef = useRef(1);
  const pillTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pillOpacity = useRef(new Animated.Value(0)).current;
  const reduceMotionRef = useRef(false);

  const [localUri, setLocalUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [cancelledMsg, setCancelledMsg] = useState(false);

  const [initialPage, setInitialPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [bookmarkedPages, setBookmarkedPages] = useState<number[]>([]);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [nightMode, setNightMode] = useState(false);

  const [pagesSheetOpen, setPagesSheetOpen] = useState(false);
  const [bookmarksSheetOpen, setBookmarksSheetOpen] = useState(false);
  const [jumpInput, setJumpInput] = useState('');

  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [pdfPassword, setPdfPassword] = useState('');
  const [passwordDraft, setPasswordDraft] = useState('');
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Scrubber layout & gesture state
  const trackWidthRef = useRef(1);
  const [scrubberPreviewPage, setScrubberPreviewPage] = useState<number | null>(null);

  const scale = ZOOM_STEPS[zoomIndex] ?? 1;
  const isCurrentBookmarked = bookmarkedPages.includes(currentPage);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        reduceMotionRef.current = Boolean(enabled);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      reduceMotionRef.current = Boolean(enabled);
    });
    return () => sub.remove();
  }, []);

  // Load saved reading position & bookmarks
  useEffect(() => {
    if (!attachmentId) return;
    getPdfReadingState(attachmentId)
      .then((state) => {
        setInitialPage(state.lastPage);
        setCurrentPage(state.lastPage);
        currentPageRef.current = state.lastPage;
        setBookmarkedPages(state.bookmarkedPages);
      })
      .catch(() => undefined);
  }, [attachmentId]);

  // Save reading progress on background & unmount
  useEffect(() => {
    const handleAppState = (nextState: AppStateStatus) => {
      if (nextState === 'background' || nextState === 'inactive') {
        if (attachmentId && currentPageRef.current >= 1) {
          void savePdfLastPage(attachmentId, currentPageRef.current);
        }
      }
    };
    const sub = AppState.addEventListener('change', handleAppState);
    return () => {
      sub.remove();
      if (attachmentId && currentPageRef.current >= 1) {
        void savePdfLastPage(attachmentId, currentPageRef.current);
      }
      if (pillTimerRef.current) {
        clearTimeout(pillTimerRef.current);
      }
      activeDownloadRef.current?.cancel();
    };
  }, [attachmentId]);

  // Android hardware back: close open sheets/modals first, then leave viewer
  const anyOverlayOpen = pagesSheetOpen || bookmarksSheetOpen || passwordModalOpen;
  useHardwareBack(() => {
    if (passwordModalOpen) {
      setPasswordModalOpen(false);
      return true;
    }
    if (pagesSheetOpen) {
      setPagesSheetOpen(false);
      return true;
    }
    if (bookmarksSheetOpen) {
      setBookmarksSheetOpen(false);
      return true;
    }
    return false;
  }, anyOverlayOpen);

  const flashPagePill = useCallback(() => {
    if (pillTimerRef.current) {
      clearTimeout(pillTimerRef.current);
    }
    if (reduceMotionRef.current) {
      pillOpacity.setValue(1);
    } else {
      Animated.timing(pillOpacity, {
        toValue: 1,
        duration: 140,
        useNativeDriver: true,
      }).start();
    }

    pillTimerRef.current = setTimeout(() => {
      if (reduceMotionRef.current) {
        pillOpacity.setValue(0);
      } else {
        Animated.timing(pillOpacity, {
          toValue: 0,
          duration: 280,
          useNativeDriver: true,
        }).start();
      }
    }, PILL_HIDE_DELAY_MS);
  }, [pillOpacity]);

  const loadDocument = useCallback(
    async (forceRefresh = false) => {
      if (!initialUrl && !materialId) {
        setLoading(false);
        setError('No PDF file link or note ID was provided.');
        return;
      }

      activeDownloadRef.current?.cancel();
      setLoading(true);
      setError(null);
      setCancelledMsg(false);
      setDownloadProgress(0);

      let targetUrl = initialUrl;
      const cacheKey = attachmentId || initialUrl;
      const headers =
        requiresAuth && accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

      try {
        if (!targetUrl && materialId) {
          const refreshed = await studyMaterialsApiService.fetchMaterialDownload(
            materialId,
            langRaw || undefined,
          );
          targetUrl = refreshed.download_url ?? refreshed.url ?? refreshed.files?.[0]?.url ?? '';
        }

        if (!targetUrl) {
          throw new Error('This PDF attachment is currently unavailable.');
        }

        const task = startCachedPdfDownload({
          url: targetUrl,
          cacheKey,
          headers,
          forceRefresh,
          onProgress: (ratio) => setDownloadProgress(ratio),
        });
        activeDownloadRef.current = task;

        try {
          const uri = await task.promise;
          setLocalUri(uri);
        } catch (dlErr) {
          if (dlErr instanceof Error && dlErr.message === 'PDF_DOWNLOAD_CANCELLED') {
            setCancelledMsg(true);
            setError('Download cancelled. Tap Retry to open this PDF.');
            return;
          }
          if (dlErr instanceof Error && dlErr.message === 'PDF_LINK_EXPIRED' && materialId) {
            const refreshed = await studyMaterialsApiService.fetchMaterialDownload(
              materialId,
              langRaw || undefined,
            );
            const freshUrl =
              refreshed.download_url ?? refreshed.url ?? refreshed.files?.[0]?.url ?? '';
            if (!freshUrl) {
              throw new Error('This PDF link has expired and could not be refreshed.');
            }
            const retryTask = startCachedPdfDownload({
              url: freshUrl,
              cacheKey,
              headers,
              forceRefresh: true,
              onProgress: (ratio) => setDownloadProgress(ratio),
            });
            activeDownloadRef.current = retryTask;
            const uri = await retryTask.promise;
            setLocalUri(uri);
          } else if (dlErr instanceof Error && dlErr.message === 'PDF_LINK_EXPIRED') {
            throw new Error('This PDF link has expired. Go back and open it again.');
          } else {
            throw dlErr;
          }
        }
      } catch (err) {
        if (err instanceof Error && err.message === 'PDF_DOWNLOAD_CANCELLED') {
          setCancelledMsg(true);
          setError('Download cancelled. Tap Retry to open this PDF.');
        } else {
          setLocalUri(null);
          const msg = err instanceof Error ? err.message : 'Unable to load PDF document.';
          console.warn('[PdfViewer] Load failed', { attachmentId, materialId, error: msg });
          setError(
            /network|timeout|connect/i.test(msg)
              ? 'No internet connection and this PDF is not cached yet.'
              : msg,
          );
        }
      } finally {
        activeDownloadRef.current = null;
        setLoading(false);
      }
    },
    [accessToken, attachmentId, initialUrl, langRaw, materialId, requiresAuth],
  );

  useEffect(() => {
    void loadDocument(false);
  }, [loadDocument]);

  const handleCancelDownload = () => {
    activeDownloadRef.current?.cancel();
  };

  const goToPage = useCallback(
    (page: number) => {
      if (totalPages <= 0) return;
      const clamped = Math.max(1, Math.min(totalPages, Math.floor(page)));
      pdfRef.current?.setPage(clamped);
      setCurrentPage(clamped);
      currentPageRef.current = clamped;
      flashPagePill();
      AccessibilityInfo.announceForAccessibility(`Page ${clamped} of ${totalPages}`);
      if (attachmentId) {
        void savePdfLastPage(attachmentId, clamped);
      }
    },
    [attachmentId, flashPagePill, totalPages],
  );

  const handleToggleBookmark = async () => {
    if (!attachmentId) return;
    const next = await togglePdfPageBookmark(attachmentId, currentPage);
    setBookmarkedPages(next);
    const added = next.includes(currentPage);
    AccessibilityInfo.announceForAccessibility(
      added ? `Bookmarked page ${currentPage}` : `Removed bookmark from page ${currentPage}`,
    );
  };

  const handleRemoveBookmark = async (page: number) => {
    if (!attachmentId) return;
    const next = await removePdfPageBookmark(attachmentId, page);
    setBookmarkedPages(next);
  };

  const handleCycleZoom = () => {
    setZoomIndex((prev) => (prev + 1) % ZOOM_STEPS.length);
  };

  const handleJumpSubmit = () => {
    const parsed = Number.parseInt(jumpInput.trim(), 10);
    if (!Number.isFinite(parsed) || parsed < 1 || parsed > Math.max(1, totalPages)) {
      return;
    }
    setPagesSheetOpen(false);
    setJumpInput('');
    goToPage(parsed);
  };

  const handlePasswordSubmit = () => {
    if (!passwordDraft.trim()) {
      setPasswordError('Please enter the document password.');
      return;
    }
    setPasswordError(null);
    setPdfPassword(passwordDraft);
    setPasswordModalOpen(false);
    setError(null);
  };

  const displayPage = scrubberPreviewPage ?? currentPage;
  const pageFromX = useCallback(
    (locationX: number) => {
      if (totalPages <= 1) return 1;
      const ratio = Math.max(0, Math.min(1, locationX / Math.max(1, trackWidthRef.current)));
      return Math.max(1, Math.min(totalPages, Math.round(1 + ratio * (totalPages - 1))));
    },
    [totalPages],
  );

  const scrubberResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => totalPages > 1,
        onMoveShouldSetPanResponder: () => totalPages > 1,
        onPanResponderGrant: (evt) => {
          setScrubberPreviewPage(pageFromX(evt.nativeEvent.locationX));
        },
        onPanResponderMove: (evt) => {
          setScrubberPreviewPage(pageFromX(evt.nativeEvent.locationX));
        },
        onPanResponderRelease: (evt) => {
          const target = pageFromX(evt.nativeEvent.locationX);
          setScrubberPreviewPage(null);
          goToPage(target);
        },
        onPanResponderTerminate: () => {
          setScrubberPreviewPage(null);
        },
      }),
    [goToPage, pageFromX, totalPages],
  );

  const scrubberPct =
    totalPages > 1 ? Math.max(0, Math.min(100, ((displayPage - 1) / (totalPages - 1)) * 100)) : 0;

  const isDarkSurface = nightMode || appDark;
  const subtitleParts: string[] = [];
  if (totalPages > 0) subtitleParts.push(`${totalPages} ${totalPages === 1 ? 'page' : 'pages'}`);
  if (langBadge) subtitleParts.push(langBadge);
  const subtitleText = subtitleParts.join(' · ') || 'PDF Document';

  const header = (
    <View
      style={[
        styles.header,
        {
          backgroundColor: isDarkSurface ? colors.text : colors.surface,
          borderBottomColor: isDarkSurface ? '#1E293B' : colors.border,
        },
      ]}
    >
      <Pressable
        testID="pdf-back-btn"
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/J1');
        }}
        style={[
          styles.headerIconBtn,
          {
            backgroundColor: isDarkSurface ? '#1E293B' : colors.surface,
            borderColor: isDarkSurface ? '#334155' : colors.border,
          },
        ]}
      >
        <ChevronLeft size={20} color={isDarkSurface ? colors.onPrimary : colors.primary} strokeWidth={2.3} />
      </Pressable>

      <View style={{ flex: 1, minWidth: 0 }}>
        <Text
          numberOfLines={1}
          ellipsizeMode="tail"
          style={[
            styles.headerTitle,
            { color: isDarkSurface ? colors.onPrimary : colors.text },
          ]}
        >
          {documentTitle}
        </Text>
        <Text
          numberOfLines={1}
          style={[
            styles.headerSubtitle,
            { color: isDarkSurface ? '#94A3B8' : colors.secondary },
          ]}
        >
          {subtitleText}
        </Text>
      </View>

      <Pressable
        testID="pdf-bookmark-page-btn"
        accessibilityRole="button"
        accessibilityLabel={
          isCurrentBookmarked ? `Remove bookmark from page ${currentPage}` : `Bookmark page ${currentPage}`
        }
        onPress={() => void handleToggleBookmark()}
        style={[
          styles.headerIconBtn,
          {
            backgroundColor: isCurrentBookmarked
              ? colors.infoBg
              : isDarkSurface
                ? '#1E293B'
                : colors.surface,
            borderColor: isCurrentBookmarked
              ? colors.primary
              : isDarkSurface
                ? '#334155'
                : colors.border,
          },
        ]}
      >
        <Bookmark
          size={19}
          color={isCurrentBookmarked ? colors.primary : isDarkSurface ? colors.onPrimary : colors.primary}
          fill={isCurrentBookmarked ? colors.primary : 'transparent'}
          strokeWidth={2.2}
        />
      </Pressable>
    </View>
  );

  return (
    <AppShell hideNav header={header}>
      <View
        style={[
          styles.container,
          { backgroundColor: nightMode ? '#0F172A' : isDarkSurface ? '#0B1120' : '#E2E8F0' },
        ]}
      >
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.loadingTitle, { color: isDarkSurface ? colors.onPrimary : colors.text }]}>
              {downloadProgress > 0 && downloadProgress < 1
                ? `Downloading PDF... ${Math.round(downloadProgress * 100)}%`
                : 'Loading PDF document...'}
            </Text>
            {downloadProgress > 0 && downloadProgress < 1 ? (
              <View style={[styles.progressTrack, { backgroundColor: colors.border }]}>
                <View
                  style={[
                    styles.progressFill,
                    { backgroundColor: colors.primary, width: `${Math.round(downloadProgress * 100)}%` },
                  ]}
                />
              </View>
            ) : null}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel download"
              onPress={handleCancelDownload}
              style={[styles.cancelBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
            >
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>Cancel</Text>
            </Pressable>
          </View>
        ) : error ? (
          <View style={[styles.center, { padding: 20 }]}>
            <ErrorState
              title={cancelledMsg ? 'Download Cancelled' : 'Unable to Open PDF'}
              message={error}
              onRetry={() => void loadDocument(true)}
            />
          </View>
        ) : localUri ? (
          <View style={{ flex: 1 }}>
            <Pdf
              ref={pdfRef}
              source={{ uri: localUri, cache: true }}
              page={initialPage}
              password={pdfPassword || undefined}
              horizontal={false}
              scale={scale}
              minScale={MIN_SCALE}
              maxScale={MAX_SCALE}
              spacing={12}
              trustAllCerts={false}
              enableDoubleTapZoom
              style={[
                styles.pdf,
                { backgroundColor: nightMode ? '#0F172A' : '#E2E8F0' },
              ]}
              onLoadComplete={(pages) => {
                setTotalPages(pages);
                const safeStart = Math.max(1, Math.min(pages, initialPage));
                setCurrentPage(safeStart);
                currentPageRef.current = safeStart;
                flashPagePill();
                AccessibilityInfo.announceForAccessibility(
                  `${documentTitle} loaded. ${pages} pages. Page ${safeStart} of ${pages}.`,
                );
              }}
              onPageChanged={(page, pages) => {
                if (pages > 0) setTotalPages(pages);
                setCurrentPage(page);
                currentPageRef.current = page;
                flashPagePill();
                if (attachmentId) {
                  void savePdfLastPage(attachmentId, page);
                }
              }}
              onError={(err) => {
                const msg = err instanceof Error ? err.message : String(err);
                console.warn('[PdfViewer] Render error', { attachmentId, error: msg });
                if (isPasswordError(msg)) {
                  setPasswordError(pdfPassword ? 'Incorrect password. Please try again.' : null);
                  setPasswordDraft('');
                  setPasswordModalOpen(true);
                  return;
                }
                setLocalUri(null);
                setError('Unable to render this PDF. The file may be corrupted or unsupported.');
              }}
              renderActivityIndicator={() => (
                <View style={styles.center}>
                  <ActivityIndicator size="large" color={colors.primary} />
                </View>
              )}
            />

            {nightMode ? <View pointerEvents="none" style={styles.nightDimOverlay} /> : null}

            {totalPages > 0 ? (
              <Animated.View
                pointerEvents="none"
                style={[
                  styles.pagePill,
                  {
                    opacity: pillOpacity,
                    backgroundColor: 'rgba(15, 23, 42, 0.86)',
                  },
                ]}
              >
                <Text style={styles.pagePillText}>
                  Page {currentPage} of {totalPages}
                </Text>
              </Animated.View>
            ) : null}
          </View>
        ) : null}

        {/* Page scrubber + rounded bottom toolbar */}
        {!loading && !error && totalPages > 0 ? (
          <View
            style={[
              styles.bottomChrome,
              {
                backgroundColor: isDarkSurface ? '#111827' : colors.surface,
                borderTopColor: isDarkSurface ? '#1E293B' : colors.border,
                paddingBottom: Math.max(insets.bottom, 8),
              },
            ]}
          >
            <View style={styles.scrubberRow}>
              <Text style={[styles.scrubberLabel, { color: isDarkSurface ? '#94A3B8' : colors.secondary }]}>
                {displayPage}
              </Text>
              <View
                accessibilityRole="adjustable"
                accessibilityLabel="Page scrubber"
                accessibilityValue={{ min: 1, max: totalPages, now: displayPage }}
                onLayout={(e) => {
                  trackWidthRef.current = Math.max(1, e.nativeEvent.layout.width);
                }}
                {...scrubberResponder.panHandlers}
                style={styles.scrubberTrackWrap}
              >
                <View
                  style={[
                    styles.scrubberTrack,
                    { backgroundColor: isDarkSurface ? '#334155' : colors.border },
                  ]}
                >
                  <View
                    style={[
                      styles.scrubberFill,
                      { backgroundColor: colors.primary, width: `${scrubberPct}%` },
                    ]}
                  />
                </View>
                <View
                  style={[
                    styles.scrubberThumb,
                    {
                      backgroundColor: colors.primary,
                      left: `${scrubberPct}%`,
                    },
                  ]}
                />
              </View>
              <Text style={[styles.scrubberLabel, { color: isDarkSurface ? '#94A3B8' : colors.secondary }]}>
                {totalPages}
              </Text>
            </View>

            <View
              style={[
                styles.footerDivider,
                { backgroundColor: isDarkSurface ? '#1E293B' : colors.border },
              ]}
            />

            <View style={styles.footerRow}>
              <Pressable
                testID="pdf-footer-pages-btn"
                accessibilityRole="button"
                accessibilityLabel="Pages"
                onPress={() => {
                  setJumpInput(String(currentPage));
                  setPagesSheetOpen(true);
                }}
                style={styles.footerBtn}
              >
                <FileText
                  size={20}
                  color={pagesSheetOpen ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary}
                  strokeWidth={pagesSheetOpen ? 2.4 : 1.9}
                />
                <Text
                  style={[
                    styles.footerLabel,
                    {
                      color: pagesSheetOpen ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary,
                      fontWeight: pagesSheetOpen ? '800' : '600',
                    },
                  ]}
                >
                  Pages
                </Text>
              </Pressable>

              <Pressable
                testID="pdf-footer-bookmarks-btn"
                accessibilityRole="button"
                accessibilityLabel="Bookmarks"
                onPress={() => setBookmarksSheetOpen(true)}
                style={styles.footerBtn}
              >
                <Bookmark
                  size={20}
                  color={bookmarksSheetOpen ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary}
                  fill={bookmarksSheetOpen ? colors.primary : 'transparent'}
                  strokeWidth={bookmarksSheetOpen ? 2.4 : 1.9}
                />
                <Text
                  style={[
                    styles.footerLabel,
                    {
                      color: bookmarksSheetOpen ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary,
                      fontWeight: bookmarksSheetOpen ? '800' : '600',
                    },
                  ]}
                >
                  Bookmarks
                </Text>
              </Pressable>

              <Pressable
                testID="pdf-footer-zoom-btn"
                accessibilityRole="button"
                accessibilityLabel={`Zoom ${Math.round(scale * 100)} percent`}
                onPress={handleCycleZoom}
                style={styles.footerBtn}
              >
                <ZoomIn
                  size={20}
                  color={scale > 1 ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary}
                  strokeWidth={scale > 1 ? 2.4 : 1.9}
                />
                <Text
                  style={[
                    styles.footerLabel,
                    {
                      color: scale > 1 ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary,
                      fontWeight: scale > 1 ? '800' : '600',
                    },
                  ]}
                >
                  Zoom {Math.round(scale * 100)}%
                </Text>
              </Pressable>

              <Pressable
                testID="pdf-footer-night-btn"
                accessibilityRole="button"
                accessibilityLabel={nightMode ? 'Disable night mode' : 'Enable night mode'}
                onPress={() => setNightMode((prev) => !prev)}
                style={styles.footerBtn}
              >
                <Moon
                  size={20}
                  color={nightMode ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary}
                  fill={nightMode ? colors.primary : 'transparent'}
                  strokeWidth={nightMode ? 2.4 : 1.9}
                />
                <Text
                  style={[
                    styles.footerLabel,
                    {
                      color: nightMode ? colors.primary : isDarkSurface ? '#CBD5E1' : colors.secondary,
                      fontWeight: nightMode ? '800' : '600',
                    },
                  ]}
                >
                  Night
                </Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </View>

      {/* Pages Jump Bottom Sheet */}
      <Modal visible={pagesSheetOpen} transparent animationType="slide" onRequestClose={() => setPagesSheetOpen(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setPagesSheetOpen(false)}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
            <Pressable
              style={[
                styles.sheet,
                {
                  backgroundColor: colors.surface,
                  paddingBottom: Math.max(insets.bottom, 16),
                },
              ]}
              onPress={(e) => e.stopPropagation()}
            >
              <View style={styles.sheetHeader}>
                <Text style={[styles.sheetTitle, { color: colors.text }]}>Jump to Page</Text>
                <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setPagesSheetOpen(false)} style={styles.sheetCloseBtn}>
                  <X size={20} color={colors.secondary} />
                </Pressable>
              </View>
              <Text style={{ color: colors.secondary, fontSize: 12 }}>
                Enter a page number between 1 and {totalPages}.
              </Text>
              <View style={styles.jumpRow}>
                <TextInput
                  accessibilityLabel="Page number"
                  keyboardType="number-pad"
                  value={jumpInput}
                  onChangeText={setJumpInput}
                  onSubmitEditing={handleJumpSubmit}
                  placeholder={`1 – ${totalPages}`}
                  placeholderTextColor={colors.secondary}
                  style={[
                    styles.jumpInput,
                    {
                      borderColor: colors.border,
                      color: colors.text,
                      borderRadius: radius.md,
                    },
                  ]}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Go to page"
                  onPress={handleJumpSubmit}
                  style={[styles.jumpGoBtn, { backgroundColor: colors.primary, borderRadius: radius.md }]}
                >
                  <Text style={{ color: colors.onPrimary, fontWeight: '800', fontSize: 13 }}>Go</Text>
                </Pressable>
              </View>
            </Pressable>
          </KeyboardAvoidingView>
        </Pressable>
      </Modal>

      {/* Bookmarks Bottom Sheet */}
      <Modal visible={bookmarksSheetOpen} transparent animationType="slide" onRequestClose={() => setBookmarksSheetOpen(false)}>
        <Pressable style={styles.sheetBackdrop} onPress={() => setBookmarksSheetOpen(false)}>
          <Pressable
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                paddingBottom: Math.max(insets.bottom, 16),
                maxHeight: '60%',
              },
            ]}
            onPress={(e) => e.stopPropagation()}
          >
            <View style={styles.sheetHeader}>
              <Text style={[styles.sheetTitle, { color: colors.text }]}>
                Bookmarked Pages ({bookmarkedPages.length})
              </Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={() => setBookmarksSheetOpen(false)} style={styles.sheetCloseBtn}>
                <X size={20} color={colors.secondary} />
              </Pressable>
            </View>
            {bookmarkedPages.length === 0 ? (
              <Text style={{ color: colors.secondary, fontSize: 13, paddingVertical: 12 }}>
                No bookmarked pages yet. Tap the bookmark icon in the header to save a page.
              </Text>
            ) : (
              <ScrollView contentContainerStyle={{ gap: 8 }}>
                {bookmarkedPages.map((pg) => (
                  <View
                    key={pg}
                    style={[
                      styles.bookmarkRow,
                      { borderColor: colors.border, backgroundColor: colors.canvas, borderRadius: radius.md },
                    ]}
                  >
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Go to bookmarked page ${pg}`}
                      onPress={() => {
                        setBookmarksSheetOpen(false);
                        goToPage(pg);
                      }}
                      style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}
                    >
                      <Bookmark size={16} color={colors.primary} fill={colors.primary} />
                      <Text style={{ color: colors.text, fontSize: 13.5, fontWeight: '700' }}>Page {pg}</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove bookmark for page ${pg}`}
                      onPress={() => void handleRemoveBookmark(pg)}
                      style={styles.sheetCloseBtn}
                    >
                      <Trash2 size={17} color={colors.crimson} />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      {/* Password Prompt Modal */}
      <Modal visible={passwordModalOpen} transparent animationType="fade" onRequestClose={() => setPasswordModalOpen(false)}>
        <View style={styles.sheetBackdrop}>
          <View style={[styles.passwordCard, { backgroundColor: colors.surface, borderRadius: radius.lg }]}>
            <Text style={[styles.sheetTitle, { color: colors.text }]}>Password Required</Text>
            <Text style={{ color: colors.secondary, fontSize: 12.5 }}>
              This PDF is password protected. Enter the password to view it.
            </Text>
            <TextInput
              accessibilityLabel="PDF password"
              secureTextEntry
              value={passwordDraft}
              onChangeText={(v) => {
                setPasswordDraft(v);
                if (passwordError) setPasswordError(null);
              }}
              placeholder="Enter password"
              placeholderTextColor={colors.secondary}
              style={[
                styles.jumpInput,
                { borderColor: passwordError ? colors.crimson : colors.border, color: colors.text, borderRadius: radius.md },
              ]}
            />
            {passwordError ? (
              <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>{passwordError}</Text>
            ) : null}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setPasswordModalOpen(false);
                  if (router.canGoBack()) router.back();
                }}
                style={[styles.modalBtn, { borderWidth: 1, borderColor: colors.border, borderRadius: radius.md }]}
              >
                <Text style={{ color: colors.text, fontWeight: '700' }}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={handlePasswordSubmit}
                style={[styles.modalBtn, { backgroundColor: colors.primary, borderRadius: radius.md }]}
              >
                <Text style={{ color: colors.onPrimary, fontWeight: '800' }}>Unlock</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  headerIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  headerSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 1,
  },
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  loadingTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  progressTrack: {
    width: '72%',
    height: 6,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
  },
  cancelBtn: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  pdf: {
    flex: 1,
    width: '100%',
  },
  nightDimOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(2, 6, 23, 0.34)',
  },
  pagePill: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: 16,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  pagePillText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  bottomChrome: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingTop: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 10,
  },
  scrubberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 18,
    paddingBottom: 10,
  },
  scrubberLabel: {
    fontSize: 12,
    fontWeight: '700',
    minWidth: 18,
    textAlign: 'center',
  },
  scrubberTrackWrap: {
    flex: 1,
    height: 28,
    justifyContent: 'center',
  },
  scrubberTrack: {
    height: 5,
    borderRadius: 999,
    overflow: 'hidden',
  },
  scrubberFill: {
    height: '100%',
    borderRadius: 999,
  },
  scrubberThumb: {
    position: 'absolute',
    width: 18,
    height: 18,
    borderRadius: 9,
    marginLeft: -9,
    top: 5,
  },
  footerDivider: {
    height: 1,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 6,
    paddingHorizontal: 8,
  },
  footerBtn: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  footerLabel: {
    fontSize: 11,
  },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 18,
    gap: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  sheetCloseBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  jumpRow: {
    flexDirection: 'row',
    gap: 10,
  },
  jumpInput: {
    flex: 1,
    minHeight: 46,
    borderWidth: 1,
    paddingHorizontal: 14,
    fontSize: 14,
    fontWeight: '600',
  },
  jumpGoBtn: {
    minWidth: 72,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  bookmarkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 12,
    paddingRight: 4,
  },
  passwordCard: {
    margin: 20,
    marginBottom: 40,
    padding: 18,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
