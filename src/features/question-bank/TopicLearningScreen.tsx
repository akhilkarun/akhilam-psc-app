import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { demoContentService } from '../../services/demoContentService';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function TopicLearningScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const questions = demoContentService.getPracticeQuestions();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);

  const current = questions[questionIndex % questions.length];
  const bookmarkId = `q-${questionIndex}`;
  const isSaved = bookmarks.includes(bookmarkId);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>
            Kerala Renaissance • Q {questionIndex + 1}/120
          </Text>
          <Pressable accessibilityRole="button" onPress={() => toggleBookmark(bookmarkId)}>
            <Text style={{ color: colors.amber, fontSize: 10, fontWeight: '800' }}>
              {isSaved ? '★ Saved' : '☆ Save'}
            </Text>
          </Pressable>
        </View>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>
          {current.question}
        </Text>
        {current.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrect = index === current.correct;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected: isSelected }}
              onPress={() => setSelectedAnswer(index)}
              style={{
                marginTop: 8,
                borderWidth: 2,
                borderColor: isSelected ? (isCorrect ? colors.emerald : colors.crimson) : colors.border,
                borderRadius: radius.md,
                backgroundColor: isSelected
                  ? isCorrect
                    ? colors.successBg
                    : colors.dangerBg
                  : colors.surface,
                padding: 12,
              }}
            >
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>
                {String.fromCharCode(65 + index)}. {option}
              </Text>
            </Pressable>
          );
        })}
        {selectedAnswer !== null ? (
          <Text
            style={{
              color: colors.secondary,
              backgroundColor: colors.infoBg,
              borderRadius: radius.md,
              padding: 10,
              fontSize: 10,
              lineHeight: 17,
              marginTop: 10,
            }}
          >
            {current.explanation}
          </Text>
        ) : null}
      </Card>

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <PrimaryButton
          label="Previous"
          variant="secondary"
          disabled={questionIndex === 0}
          onPress={() => {
            setQuestionIndex((value) => Math.max(0, value - 1));
            setSelectedAnswer(null);
          }}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          label="Next"
          onPress={() => {
            setQuestionIndex((value) => value + 1);
            setSelectedAnswer(null);
          }}
          style={{ flex: 1 }}
        />
      </View>
    </ScrollView>
  );
}
