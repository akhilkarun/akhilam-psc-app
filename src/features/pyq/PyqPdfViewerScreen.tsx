import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { type Href, useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, Download, FileText, Share2 } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { openPdfInApp } from '../pdf/pdfViewerNavigation';
import { workspaceApiService } from '../notes/services/workspaceApiService';
import { type StudyMaterialDetail, studyMaterialsApiService } from './services/studyMaterialsApiService';

function stripHtml(html: string): string {
  return html
    .replace(/<\/(p|li|h[1-6]|div)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function PyqPdfViewerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ materialId?: string }>();
  const { dark, colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [detail, setDetail] = useState<StudyMaterialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [bookmarked, setBookmarked] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!params.materialId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await studyMaterialsApiService.fetchMaterialDetail(params.materialId);
      setDetail(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load material details.');
    } finally {
      setLoading(false);
    }
  }, [params.materialId]);

  useEffect(() => {
    loadDetail().catch(() => undefined);
  }, [loadDetail]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading document..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to open document" message={error} onRetry={loadDetail} />
      </View>
    );
  }

  if (!detail) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md, gap: 12 }}>
        <EmptyState
          title="No document selected"
          description="Choose a study note, revision capsule, or PYQ paper from the library to read."
          actionLabel="Browse Study Library"
          onAction={() => router.push('/J1' as Href)}
        />
        <PrimaryButton label="Open PYQ Library" variant="secondary" onPress={() => router.push('/E1' as Href)} />
      </View>
    );
  }

  const title =
    (language === 'ml'
      ? detail.title_ml || detail.translations?.ml?.title || detail.title_en || detail.translations?.en?.title
      : detail.title_en || detail.translations?.en?.title || detail.title_ml || detail.translations?.ml?.title) ??
    detail.slug;
  const rawBody =
    (language === 'ml'
      ? detail.body_ml ||
        detail.translations?.ml?.body_html ||
        detail.body_en ||
        detail.translations?.en?.body_html
      : detail.body_en ||
        detail.translations?.en?.body_html ||
        detail.body_ml ||
        detail.translations?.ml?.body_html) ?? '';
  const cleanBody = stripHtml(rawBody);

  const handleBookmark = () => {
    setBookmarked((prev) => !prev);
    workspaceApiService
      .saveBookmark({ type: 'material', itemId: detail.id, collectionName: 'Study Notes' })
      .catch(() => undefined);
  };

  const handleShare = () => {
    Share.share({ message: `${title}\n\nShared from AKHILAM PSC` }).catch(() => undefined);
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
      <Card style={{ gap: 10 }}>
        <View style={styles.badgeRow}>
          <View style={[styles.typeBadge, { backgroundColor: dark ? colors.infoBg : '#EEF4FF' }]}>
            <FileText size={13} color={colors.primary} strokeWidth={2.2} />
            <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>
              {detail.type.toUpperCase()}
            </Text>
          </View>
          {detail.subject ? (
            <Text style={{ color: colors.secondary, fontSize: 11, fontWeight: '700' }}>
              {language === 'ml' ? (detail.subject.name_ml || detail.subject.name_en) : detail.subject.name_en}
            </Text>
          ) : null}
        </View>

        <Text style={{ color: colors.text, fontSize: 17, fontWeight: '900', lineHeight: 24 }}>{title}</Text>

        <View style={styles.actionBar}>
          <Pressable
            onPress={handleBookmark}
            style={[
              styles.toolBtn,
              {
                borderColor: bookmarked ? colors.saffron : colors.border,
                backgroundColor: bookmarked ? (dark ? colors.warningBg : '#FFF7ED') : colors.surface,
              },
            ]}
          >
            <Bookmark size={15} color={bookmarked ? colors.saffron : colors.text} strokeWidth={2.2} />
            <Text style={{ color: bookmarked ? colors.saffron : colors.text, fontSize: 11, fontWeight: '700' }}>
              {bookmarked ? 'Bookmarked' : 'Bookmark'}
            </Text>
          </Pressable>
          <Pressable
            onPress={handleShare}
            style={[styles.toolBtn, { borderColor: colors.border, backgroundColor: colors.surface }]}
          >
            <Share2 size={15} color={colors.text} strokeWidth={2.2} />
            <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>Share</Text>
          </Pressable>
        </View>
      </Card>

      {cleanBody ? (
        <Card style={{ gap: 8 }}>
          <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>STUDY CONTENT</Text>
          <Text style={{ color: colors.text, fontSize: 13, lineHeight: 21 }}>{cleanBody}</Text>
        </Card>
      ) : null}

      {(detail.files ?? []).length > 0 ? (
        detail.files!.map((file) => (
          <Card key={file.id} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.fileIcon, { backgroundColor: dark ? colors.slate100 : '#EEF4FF' }]}>
                <Download size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{file.file_name}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11 }}>
                  {file.mime_type} • {Math.round(file.size_bytes / 1024)} KB
                </Text>
              </View>
            </View>
            <PrimaryButton
              label="Open PDF in App"
              onPress={() => {
                if (file.url) {
                  openPdfInApp(router, {
                    url: file.url,
                    title: file.file_name || file.original_name || title,
                    fileId: file.id,
                    materialId: detail.id,
                    lang: file.lang,
                    mimeType: file.mime_type || 'application/pdf',
                  });
                } else {
                  void studyMaterialsApiService
                    .fetchMaterialDownload(detail.id, file.lang)
                    .then((res) => {
                      const url = res.download_url ?? res.url ?? res.files?.[0]?.url;
                      if (url) {
                        openPdfInApp(router, {
                          url,
                          title: file.file_name || file.original_name || title,
                          fileId: file.id,
                          materialId: detail.id,
                          lang: file.lang,
                          mimeType: file.mime_type || 'application/pdf',
                        });
                      }
                    })
                    .catch(() => undefined);
                }
              }}
            />
          </Card>
        ))
      ) : null}

      <PrimaryButton
        label="Practice Related Questions →"
        variant="secondary"
        onPress={() => router.push('/F1' as Href)}
      />
    </ScrollView>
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
    gap: 8,
    marginTop: 4,
  },
  toolBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
  },
  fileIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
