import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { demoContentService } from '../../services/demoContentService';
import { useAppTheme } from '../../theme';

export function GlobalSearchScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [query, setQuery] = useState('');
  const results = demoContentService.searchCatalog(query);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <View
        style={{
          borderWidth: 2,
          borderColor: colors.cobalt,
          borderRadius: radius.md,
          backgroundColor: colors.surface,
          padding: 10,
        }}
      >
        <TextInput
          accessibilityLabel="Global search"
          value={query}
          onChangeText={setQuery}
          placeholder="Search PYQs, syllabus, notifications..."
          placeholderTextColor={colors.secondary}
          style={{ color: colors.text, fontSize: 12 }}
        />
      </View>

      {results.length === 0 ? (
        <EmptyState
          title="No matching results"
          description="Try searching for Constitution, Kerala Renaissance, or LDC 2024."
          actionLabel="Clear Search"
          onAction={() => setQuery('')}
        />
      ) : (
        results.map((entry) => (
          <Pressable
            key={entry.title}
            accessibilityRole="button"
            onPress={() => router.push(screenHref('F5'))}
          >
            <Card>
              <Text
                style={{
                  color: entry.kind === 'QUESTION' ? colors.cobalt : colors.saffron,
                  fontSize: 9,
                  fontWeight: '900',
                }}
              >
                {entry.kind}
              </Text>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 5 }}>
                {entry.title}
              </Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>{entry.subtitle}</Text>
            </Card>
          </Pressable>
        ))
      )}
    </ScrollView>
  );
}
