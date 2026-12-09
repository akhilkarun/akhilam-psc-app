import { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { EmptyState } from '../../components/feedback/StateViews';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const PAPERS = [
  'LDC 2024 • 100 Questions',
  'Secretariat Assistant 2023 • 100 Questions',
  'Police Constable 2022 • 100 Questions',
] as const;

export function PyqLibraryScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [filter, setFilter] = useState('');
  const filtered = PAPERS.filter((paper) =>
    paper.toLowerCase().includes(filter.trim().toLowerCase()),
  );

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <TextInput
        accessibilityLabel="Filter PYQ papers"
        value={filter}
        onChangeText={setFilter}
        placeholder="Filter by year, post or subject"
        placeholderTextColor={colors.secondary}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: 12,
          backgroundColor: colors.surface,
          color: colors.text,
          fontSize: 12,
        }}
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No papers found"
          description="No previous year papers matched your filter."
          actionLabel="Show All Papers"
          onAction={() => setFilter('')}
        />
      ) : (
        filtered.map((paper) => (
          <Card key={paper}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{paper}</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>
              Official final key • Offline ready
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(screenHref('E10'))}
                style={{
                  flex: 1,
                  backgroundColor: colors.saffron,
                  borderRadius: radius.md,
                  alignItems: 'center',
                  paddingVertical: 10,
                }}
              >
                <Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '800' }}>Practice</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => router.push(screenHref('E5'))}
                style={{
                  flex: 1,
                  borderWidth: 1,
                  borderColor: colors.primary,
                  borderRadius: radius.md,
                  alignItems: 'center',
                  paddingVertical: 10,
                }}
              >
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>PDF View</Text>
              </Pressable>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}
