import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { useReferenceData } from '../../hooks/useReferenceData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';

export function ExamCategoriesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const { language } = useTranslation();
  const { examCategories, loading, error, reload } = useReferenceData();

  if (loading && examCategories.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <LoadingState message="Loading exam categories..." />
      </View>
    );
  }

  if (error && examCategories.length === 0) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: spacing.md }}>
        <ErrorState title="Unable to load categories" message={error} onRetry={reload} />
      </View>
    );
  }

  return (
    <ScrollView
      contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} />}
    >
      {examCategories.length === 0 ? (
        <EmptyState
          title="No categories available"
          description="No published exam categories were found."
          actionLabel="Refresh"
          onAction={reload}
        />
      ) : (
        examCategories.map((category, idx) => {
          const accent = idx % 3 === 0 ? colors.primary : idx % 3 === 1 ? colors.saffron : colors.emerald;
          const title = language === 'ml' ? (category.name_ml || category.name_en) : category.name_en;
          return (
            <Pressable
              key={category.id}
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/D7', params: { categoryId: category.id } } as Href)}
            >
              <Card style={{ borderLeftWidth: 4, borderLeftColor: accent }}>
                <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{title}</Text>
                <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 4 }}>
                  {category.level.toUpperCase()}
                  {category.exam_count ? ` • ${category.exam_count} examinations` : ''}
                </Text>
              </Card>
            </Pressable>
          );
        })
      )}
    </ScrollView>
  );
}
