import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Share2,
  Sparkles,
  Trash2,
} from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import {
  deleteCachedPdf,
  getCachedPdfUri,
  startCachedPdfDownload,
} from '../pdf/pdfCacheService';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';
import { StudyMaterialBlockRenderer } from './components/StudyMaterialBlockRenderer';
import {
  type StudyMaterialDetail,
  type StudyMaterialFileItem,
  studyMaterialsApiService,
} from '../pyq/services/studyMaterialsApiService';
import { workspaceApiService } from './services/workspaceApiService';

function stripHtml(html: string): string {
  return html
    .replace(/<\/(p|li|h[1-6]|div|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function getTypeConfig(type: string) {
  switch (type) {
    case 'revision':
      return {
        header: 'Revision Capsule',
        sectionLabel: 'REVISION SUMMARY',
        badgeLabel: 'REVISION CAPSULE',
        Icon: Sparkles,
      };
    case 'short_note':
      return {
        header: 'Short Note',
        sectionLabel: 'KEY FACTS & SHORT NOTES',
        badgeLabel: 'SHORT NOTE',
        Icon: BookOpen,
      };
    case 'pdf':
      return {
        header: 'PDF Document',
        sectionLabel: 'DOCUMENT OVERVIEW',
        badgeLabel: 'PDF',
        Icon: FileText,
      };
    case 'pyq_collection':
      return {
        header: 'PYQ Collection',
        sectionLabel: 'COLLECTION DETAILS',
        badgeLabel: 'PYQ COLLECTION',
        Icon: FileText,
      };
    default:
      return {
        header: 'Study Note',
        sectionLabel: 'STUDY CONTENT',
        badgeLabel: 'STUDY NOTE',
        Icon: BookOpen,
      };
  }
}

function formatDisplayFileName(
  file: StudyMaterialFileItem,
  allFiles: StudyMaterialFileItem[],
): string {
  const rawName = (file.file_name || file.original_name || 'Study Document.pdf')
    .replace(/\.pdf$/i, '')
    .trim();
  const hasDuplicate = allFiles.filter(
    (other) =>
      (other.file_name || other.original_name || '')
        .replace(/\.pdf$/i, '')
        .trim()
        .toLowerCase() === rawName.toLowerCase(),
  ).length > 1;

  if (!hasDuplicate || !file.lang) return rawName;
  const langLabel =
    file.lang.toLowerCase() === 'ml'
      ? 'Malayalam'
      : file.lang.toLowerCase() === 'en'
        ? 'English'
        : file.lang.toUpperCase();
  return `${rawName} (${langLabel})`;
}

export function StudyMaterialDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ id?: string; type?: string }>();
  const { dark, colors, spacing, radius } = useAppTheme();
  const { language } = useTranslation();

  const [detail, setDetail] = useState<StudyMaterialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [cachedIds, setCachedIds] = useState<Record<string, boolean>>({});
  const [downloadingPct, setDownloadingPct] = useState<Record<string, number>>({});
  const [openingFileId, setOpeningFileId] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const materialId = typeof params.id === 'string' ? params.id : '';

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadDetail = useCallback(async () => {
    if (!materialId) {
      setLoading(false);
      setError('Invalid study material ID.');
      return;
    }
    setLoading(true);
    setError(null);
    setFileError(null);
    try {
      const data = await studyMaterialsApiService.fetchMaterialDetail(materialId);
      setDetail(data);

      // Check local offline cache status for each attachment
      const files = data.files ?? [];
      if (files.length > 0) {
        const statuses: Record<string, boolean> = {};
        await Promise.all(
          files.map(async (f) => {
            const uri = await getCachedPdfUri(f.id);
            statuses[f.id] = Boolean(uri);
          }),
        );
        setCachedIds(statuses);
      }
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load study material.');
    } finally {
      setLoading(false);
    }
  }, [materialId]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  const orderedFiles = useMemo(() => {
    const files = detail?.files ?? [];
    return [...files].sort((a, b) => {
      const aMatch = (a.lang ?? '').toLowerCase() === language.toLowerCase() ? 0 : 1;
      const bMatch = (b.lang ?? '').toLowerCase() === language.toLowerCase() ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [detail?.files, language]);

  const effectiveType = detail?.type ?? (typeof params.type === 'string' ? params.type : 'note');
  const config = getTypeConfig(effectiveType);
  const TypeIcon = config.Icon;
  const accent = effectiveType === 'revision' ? colors.saffron : colors.primary;
  const badgeBg =
    effectiveType === 'revision'
      ? dark
        ? colors.warningBg
        : '#FFF7ED'
      : dark
        ? colors.infoBg
        : '#EEF4FF';

  const title = detail
    ? ((language === 'ml'
        ? detail.title_ml ||
          detail.translations?.ml?.title ||
          detail.title_en ||
          detail.translations?.en?.title
        : detail.title_en ||
          detail.translations?.en?.title ||
          detail.title_ml ||
          detail.translations?.ml?.title) ?? detail.slug)
    : config.header;

  const summary = detail
    ? ((language === 'ml'
        ? detail.summary_ml ||
          detail.translations?.ml?.summary ||
          detail.summary_en ||
          detail.translations?.en?.summary
        : detail.summary_en ||
          detail.translations?.en?.summary ||
          detail.summary_ml ||
          detail.translations?.ml?.summary) ?? '')
    : '';

  const rawBody = detail
    ? ((language === 'ml'
        ? detail.body_ml ||
          detail.translations?.ml?.body_html ||
          detail.body_en ||
          detail.translations?.en?.body_html
        : detail.body_en ||
          detail.translations?.en?.body_html ||
          detail.body_ml ||
          detail.translations?.ml?.body_html) ?? '')
    : '';
  const cleanBody = stripHtml(rawBody);

  const activeBlocks = useMemo(() => {
    const mlBlocks = detail?.content_blocks?.ml ?? [];
    const enBlocks = detail?.content_blocks?.en ?? [];
    if (language === 'ml') {
      return mlBlocks.length > 0 ? mlBlocks : enBlocks;
    }
    return enBlocks.length > 0 ? enBlocks : mlBlocks;
  }, [detail?.content_blocks, language]);

  const resolveFileUrl = async (file: StudyMaterialFileItem): Promise<string | null> => {
    if (file.url) return file.url;
    if (!detail) return null;
    const res = await studyMaterialsApiService.fetchMaterialDownload(detail.id, file.lang);
    return res.download_url ?? res.url ?? res.files?.[0]?.url ?? null;
  };

  const handleOpenFile = async (file: StudyMaterialFileItem, displayTitle: string) => {
    if (!detail) return;
    setOpeningFileId(file.id);
    setFileError(null);
    try {
      const targetUrl = await resolveFileUrl(file);
      if (!targetUrl) {
        setFileError('This PDF attachment is currently unavailable.');
        return;
      }
      openPdfInApp(router, {
        url: targetUrl,
        title: displayTitle,
        noteId: detail.id,
        attachmentId: file.id,
        language: file.lang,
        mimeType: file.mime_type || 'application/pdf',
      });
    } catch (err) {
      setFileError((err as ApiError).message || 'Unable to open PDF.');
    } finally {
      setOpeningFileId(null);
    }
  };

  const handleDownloadFile = async (file: StudyMaterialFileItem) => {
    if (!detail || downloadingPct[file.id] !== undefined) return;
    setFileError(null);
    setDownloadingPct((prev) => ({ ...prev, [file.id]: 0.05 }));
    try {
      const targetUrl = await resolveFileUrl(file);
      if (!targetUrl) {
        throw new Error('Download link unavailable.');
      }
      const task = startCachedPdfDownload({
        url: targetUrl,
        cacheKey: file.id,
        onProgress: (ratio) => {
          setDownloadingPct((prev) => ({ ...prev, [file.id]: ratio }));
        },
      });
      await task.promise;
      setCachedIds((prev) => ({ ...prev, [file.id]: true }));
      showToast('Saved for offline reading');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to download PDF.';
      if (msg !== 'PDF_DOWNLOAD_CANCELLED') {
        setFileError(msg);
      }
    } finally {
      setDownloadingPct((prev) => {
        const next = { ...prev };
        delete next[file.id];
        return next;
      });
    }
  };

  const handleDeleteCached = (file: StudyMaterialFileItem, displayTitle: string) => {
    Alert.alert(
      'Remove Offline PDF?',
      `Delete the downloaded copy of "${displayTitle}" from this device?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteCachedPdf(file.id).then(() => {
              setCachedIds((prev) => ({ ...prev, [file.id]: false }));
              showToast('Offline copy removed');
            });
          },
        },
      ],
    );
  };

  const handleBookmark = () => {
    if (!detail) return;
    const nextState = !bookmarked;
    setBookmarked(nextState);
    showToast(nextState ? 'Note bookmarked' : 'Bookmark removed');
    if (nextState) {
      workspaceApiService
        .saveBookmark({ type: 'material', itemId: detail.id, collectionName: 'Study Notes' })
        .catch(() => undefined);
    } else {
      workspaceApiService.removeBookmark(detail.id).catch(() => undefined);
    }
  };

  const handleShare = () => {
    Share.share({ message: `${title}\n\nShared from AKHILAM PSC` }).catch(() => undefined);
  };

  return (
    <AppShell title={config.header} showBack currentScreen="J1">
      {loading ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <LoadingState message={`Loading ${config.header.toLowerCase()}...`} />
        </View>
      ) : error ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <ErrorState title="Unable to open material" message={error} onRetry={loadDetail} />
        </View>
      ) : !detail ? (
        <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
          <EmptyState
            title="Material not found"
            description="Choose a study note, revision capsule, or PDF from the library."
            actionLabel="Browse Study Library"
            onAction={() => router.push('/J1' as Href)}
          />
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{
              padding: spacing.lg,
              gap: spacing.md,
              paddingBottom: Math.max(insets.bottom, 16) + 96,
            }}
          >
            <Card style={{ gap: 10, padding: spacing.lg }}>
              <View style={styles.badgeRow}>
                <View style={[styles.typeBadge, { backgroundColor: badgeBg }]}>
                  <TypeIcon size={13} color={accent} strokeWidth={2.2} />
                  <Text style={{ color: accent, fontSize: 10, fontWeight: '900' }}>
                    {config.badgeLabel}
                  </Text>
                </View>
                {detail.subject ? (
                  <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '700' }}>
                    {language === 'ml'
                      ? detail.subject.name_ml || detail.subject.name_en
                      : detail.subject.name_en}
                  </Text>
                ) : null}
              </View>

              <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900', lineHeight: 24 }}>
                {title}
              </Text>
              {summary ? (
                <Text style={{ color: colors.secondary, fontSize: 12.5, lineHeight: 19 }}>
                  {summary}
                </Text>
              ) : null}

              <View style={styles.actionBar}>
                <Pressable
                  testID="study-note-bookmark-btn"
                  accessibilityRole="button"
                  accessibilityLabel={bookmarked ? 'Remove bookmark' : 'Bookmark study note'}
                  onPress={handleBookmark}
                  style={[
                    styles.toolBtn,
                    {
                      borderColor: bookmarked ? colors.primary : colors.border,
                      backgroundColor: bookmarked ? colors.infoBg : colors.surface,
                    },
                  ]}
                >
                  <Bookmark
                    size={16}
                    color={bookmarked ? colors.primary : colors.text}
                    fill={bookmarked ? colors.primary : 'transparent'}
                    strokeWidth={2.2}
                  />
                  <Text
                    style={{
                      color: bookmarked ? colors.primary : colors.text,
                      fontSize: 12,
                      fontWeight: '700',
                    }}
                  >
                    {bookmarked ? 'Bookmarked' : 'Bookmark'}
                  </Text>
                </Pressable>
                <Pressable
                  testID="study-note-share-btn"
                  accessibilityRole="button"
                  accessibilityLabel="Share study note"
                  onPress={handleShare}
                  style={[
                    styles.toolBtn,
                    { borderColor: colors.border, backgroundColor: colors.surface },
                  ]}
                >
                  <Share2 size={16} color={colors.text} strokeWidth={2.2} />
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>
                    Share
                  </Text>
                </Pressable>
              </View>
            </Card>

            {detail.locked ? (
              <Card style={{ gap: 10, padding: spacing.lg, borderColor: colors.amber, borderWidth: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Lock size={16} color={colors.amber} />
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                    Pro Content
                  </Text>
                </View>
                <Text style={{ color: colors.secondary, fontSize: 12.5, lineHeight: 18 }}>
                  Upgrade to AKHILAM PSC Pro to read the full content and open attached PDFs.
                </Text>
                <PrimaryButton
                  label="Manage Subscription"
                  onPress={() => router.push('/subscription/manage' as Href)}
                />
              </Card>
            ) : activeBlocks.length > 0 ? (
              <StudyMaterialBlockRenderer blocks={activeBlocks} />
            ) : cleanBody ? (
              <Card style={{ gap: 8, padding: spacing.lg }}>
                <Text style={{ color: accent, fontSize: 11, fontWeight: '800' }}>
                  {config.sectionLabel}
                </Text>
                <Text style={{ color: colors.text, fontSize: 13.5, lineHeight: 22 }}>
                  {cleanBody}
                </Text>
              </Card>
            ) : orderedFiles.length === 0 ? (
              <EmptyState
                title="No content available yet"
                description="The full text or PDF for this material has not been published yet."
                actionLabel="Back to Library"
                onAction={() => router.back()}
              />
            ) : null}

            {fileError ? (
              <Text style={{ color: colors.crimson, fontSize: 12, fontWeight: '700' }}>
                {fileError}
              </Text>
            ) : null}

            {!detail.locked && orderedFiles.length > 0 ? (
              <View style={{ gap: spacing.md }}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '800' }}>
                  Attached PDFs & Downloads
                </Text>
                {orderedFiles.map((file) => {
                  const displayTitle = formatDisplayFileName(file, orderedFiles);
                  const sizeKb = Math.max(1, Math.round((file.size_bytes ?? 0) / 1024));
                  const langChip = file.lang ? file.lang.toUpperCase() : 'PDF';
                  const isCached = Boolean(cachedIds[file.id]);
                  const dlRatio = downloadingPct[file.id];
                  const isDownloading = dlRatio !== undefined;

                  return (
                    <Card key={file.id} style={{ gap: 12, padding: spacing.lg }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                        <View
                          style={[
                            styles.fileIcon,
                            { backgroundColor: dark ? colors.slate100 : colors.infoBg },
                          ]}
                        >
                          <FileText size={20} color={colors.primary} strokeWidth={2.1} />
                        </View>
                        <View style={{ flex: 1, gap: 4 }}>
                          <Text
                            numberOfLines={2}
                            style={{ color: colors.text, fontSize: 13.5, fontWeight: '800', lineHeight: 19 }}
                          >
                            {displayTitle}
                          </Text>
                          <View style={styles.metaRow}>
                            <View
                              style={[
                                styles.langChip,
                                {
                                  backgroundColor: dark ? colors.slate100 : colors.infoBg,
                                  borderColor: dark ? colors.slate200 : colors.infoBorder,
                                },
                              ]}
                            >
                              <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>
                                {langChip}
                              </Text>
                            </View>
                            <Text style={{ color: colors.secondary, fontSize: 11.5, fontWeight: '600' }}>
                              PDF · {sizeKb} KB
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.fileActionsRow}>
                        <PrimaryButton
                          label={openingFileId === file.id ? 'Opening...' : 'Open'}
                          disabled={openingFileId === file.id}
                          onPress={() => void handleOpenFile(file, displayTitle)}
                          style={{ flex: 1, minHeight: 44 }}
                        />
                        {isCached ? (
                          <View style={styles.downloadedGroup}>
                            <Pressable
                              testID={`pdf-downloaded-btn-${file.id}`}
                              accessibilityRole="button"
                              accessibilityLabel={`${displayTitle} downloaded`}
                              onPress={() => void handleOpenFile(file, displayTitle)}
                              style={[
                                styles.outlineBtn,
                                {
                                  borderColor: colors.emerald,
                                  backgroundColor: colors.successBg,
                                  borderRadius: radius.md,
                                },
                              ]}
                            >
                              <CheckCircle2 size={15} color={colors.emerald} />
                              <Text style={{ color: colors.successText, fontSize: 12, fontWeight: '800' }}>
                                Downloaded
                              </Text>
                            </Pressable>
                            <Pressable
                              accessibilityRole="button"
                              accessibilityLabel={`Delete offline copy of ${displayTitle}`}
                              onPress={() => handleDeleteCached(file, displayTitle)}
                              style={[
                                styles.deleteBtn,
                                {
                                  borderColor: colors.border,
                                  backgroundColor: colors.surface,
                                  borderRadius: radius.md,
                                },
                              ]}
                            >
                              <Trash2 size={16} color={colors.crimson} />
                            </Pressable>
                          </View>
                        ) : (
                          <Pressable
                            testID={`pdf-download-btn-${file.id}`}
                            accessibilityRole="button"
                            accessibilityLabel={`Download ${displayTitle}`}
                            disabled={isDownloading}
                            onPress={() => void handleDownloadFile(file)}
                            style={[
                              styles.outlineBtn,
                              {
                                flex: 1,
                                borderColor: colors.primary,
                                backgroundColor: colors.surface,
                                borderRadius: radius.md,
                                opacity: isDownloading ? 0.75 : 1,
                              },
                            ]}
                          >
                            <Download size={15} color={colors.primary} />
                            <Text style={{ color: colors.primary, fontSize: 12.5, fontWeight: '800' }}>
                              {isDownloading ? `${Math.round(dlRatio * 100)}%` : 'Download'}
                            </Text>
                          </Pressable>
                        )}
                      </View>
                    </Card>
                  );
                })}
              </View>
            ) : null}

            <PrimaryButton
              label="Practice Related Questions →"
              variant="secondary"
              onPress={() => router.push('/F1' as Href)}
            />
          </ScrollView>

          {toastMessage ? (
            <View
              pointerEvents="none"
              style={[
                styles.toast,
                {
                  backgroundColor: colors.text,
                  bottom: 16,
                },
              ]}
            >
              <Text style={{ color: colors.onPrimary, fontSize: 12.5, fontWeight: '700' }}>
                {toastMessage}
              </Text>
            </View>
          ) : null}
        </View>
      )}
    </AppShell>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
  },
  actionBar: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  toolBtn: {
    flex: 1,
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
  },
  fileIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  langChip: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
  },
  fileActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  downloadedGroup: {
    flex: 1.3,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  outlineBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1.4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 10,
  },
  deleteBtn: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 6,
  },
});
