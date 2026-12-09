import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function PyqPracticeScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const bookmarked = bookmarks.includes('pyq-14');

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>PYQ #14 • LDC 2024</Text>
          <Pressable accessibilityRole="button" onPress={() => toggleBookmark('pyq-14')}>
            <Text style={{ color: bookmarked ? colors.amber : colors.secondary, fontSize: 10, fontWeight: '800' }}>
              {bookmarked ? '★ Saved' : '☆ Bookmark'}
            </Text>
          </Pressable>
        </View>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 8 }}>
          അരുവിപ്പുറം പ്രതിഷ്ഠ നടന്ന വർഷം ഏത്?
        </Text>
        {['1888', '1891', '1924', '1936'].map((option, index) => (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityState={{ selected: selectedAnswer === index }}
            onPress={() => setSelectedAnswer(index)}
            style={{
              marginTop: 8,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: selectedAnswer === index ? colors.emerald : colors.border,
              backgroundColor: selectedAnswer === index ? colors.successBg : colors.surface,
              padding: 10,
            }}
          >
            <Text style={{ color: colors.text, fontSize: 11 }}>
              {String.fromCharCode(65 + index)}. {option}
            </Text>
          </Pressable>
        ))}
        {selectedAnswer !== null ? (
          <Card
            style={{
              marginTop: 10,
              backgroundColor: colors.infoBg,
              borderColor: colors.infoBorder,
              padding: spacing.md,
            }}
          >
            <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>Explanation</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>
              1888-ൽ അരുവിപ്പുറത്ത് ശ്രീനാരായണ ഗുരു ശിവപ്രതിഷ്ഠ നടത്തിയതാണ്.
            </Text>
          </Card>
        ) : null}
      </Card>
    </ScrollView>
  );
}
