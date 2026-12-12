import { useCallback, useEffect, useState } from 'react';
import { Linking, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type StudyMaterialDetail, studyMaterialsApiService } from './services/studyMaterialsApiService';

export function PyqPdfViewerScreen() {
  const params = useLocalSearchParams<{ materialId?: string }>();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const [detail, setDetail] = useState<StudyMaterialDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
        <LoadingState message="Loading paper..." />
      </View>
    );
  }

  if (error) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to open paper" message={error} onRetry={loadDetail} />
      </View>
    );
  }

  if (!detail) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <EmptyState
          title="No paper selected"
          description="Select a paper or study material from the library to view it."
        />
      </View>
    );
  }

  const title = (language === 'ml' ? detail.title_ml || detail.title_en : detail.title_en || detail.title_ml) ?? detail.slug;
  const body = (language === 'ml' ? detail.body_ml || detail.body_en : detail.body_en || detail.body_ml) ?? '';

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
      <Card style={{ gap: 8 }}>
        <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>{detail.type.toUpperCase()}</Text>
        <Text style={{ color: colors.text, fontSize: 16, fontWeight: '900' }}>{title}</Text>
        {body ? <Text style={{ color: colors.secondary, fontSize: 12, lineHeight: 19 }}>{body}</Text> : null}
      </Card>

      {(detail.files ?? []).map((file) => (
        <Card key={file.id} style={{ gap: 8 }}>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{file.file_name}</Text>
          <Text style={{ color: colors.secondary, fontSize: 11 }}>
            {file.mime_type} • {Math.round(file.size_bytes / 1024)} KB
          </Text>
          <PrimaryButton label="Open File" onPress={() => Linking.openURL(file.url)} />
        </Card>
      ))}
    </ScrollView>
  );
}
