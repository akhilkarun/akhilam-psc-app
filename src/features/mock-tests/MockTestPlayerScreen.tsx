import { useEffect, useState } from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { demoContentService } from '../../services/demoContentService';
import { useAppTheme } from '../../theme';

export function MockTestPlayerScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const questions = demoContentService.getPracticeQuestions();

  const [questionIndex, setQuestionIndex] = useState(0);
  const [seconds, setSeconds] = useState(75 * 60);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [submitVisible, setSubmitVisible] = useState(false);
  const [paletteVisible, setPaletteVisible] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const current = questions[questionIndex % questions.length];
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return (
    <View style={{ flex: 1, padding: spacing.md }}>
      <Card
        style={{
          backgroundColor: colors.warningBg,
          borderColor: colors.warningBorder,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
          padding: spacing.md,
        }}
      >
        <Text style={{ color: colors.saffron, fontWeight: '900', fontSize: 12 }}>
          ⏱ {String(minutes).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => setSubmitVisible(true)}
          style={{
            backgroundColor: colors.emerald,
            borderRadius: radius.md,
            paddingHorizontal: 12,
            paddingVertical: 9,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 11, fontWeight: '800' }}>Submit</Text>
        </Pressable>
      </Card>

      <Card>
        <Text style={{ color: colors.secondary, fontSize: 9 }}>
          Question {questionIndex + 1} of 100 • +1.00 / -0.33
        </Text>
        <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>
          {current.question}
        </Text>
        {current.options.map((option, index) => {
          const selected = answers[questionIndex] === index;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => setAnswers((value) => ({ ...value, [questionIndex]: index }))}
              style={{
                marginTop: 8,
                borderWidth: 2,
                borderColor: selected ? colors.cobalt : colors.border,
                borderRadius: radius.md,
                backgroundColor: selected ? colors.infoBg : colors.surface,
                padding: 12,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>
                {String.fromCharCode(65 + index)}. {option}
              </Text>
              {selected ? <Text style={{ color: colors.cobalt, fontWeight: '900' }}>✓</Text> : null}
            </Pressable>
          );
        })}
      </Card>

      <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            setMarked((value) => (value.includes(questionIndex) ? value : [...value, questionIndex]))
          }
          style={{
            flex: 1,
            backgroundColor: colors.indigoBg,
            borderRadius: radius.md,
            alignItems: 'center',
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>Mark Review</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setQuestionIndex((value) => Math.max(0, value - 1))}
          style={{
            flex: 1,
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            alignItems: 'center',
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: colors.text, fontSize: 10, fontWeight: '800' }}>Previous</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setPaletteVisible(true)}
          style={{
            flex: 1,
            backgroundColor: colors.primary,
            borderRadius: radius.md,
            alignItems: 'center',
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '800' }}>Grid</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => setQuestionIndex((value) => value + 1)}
          style={{
            flex: 1,
            backgroundColor: colors.cobalt,
            borderRadius: radius.md,
            alignItems: 'center',
            paddingVertical: 12,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '800' }}>Next</Text>
        </Pressable>
      </View>

      <Modal
        transparent
        visible={paletteVisible}
        animationType="fade"
        onRequestClose={() => setPaletteVisible(false)}
      >
        <Pressable
          onPress={() => setPaletteVisible(false)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}
        >
          <Pressable
            style={{
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              padding: spacing.lg,
            }}
          >
            <SectionTitle>Question Palette</SectionTitle>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
              {Array.from({ length: 20 }).map((_, index) => {
                const answered = answers[index] !== undefined;
                const isMarked = marked.includes(index);
                return (
                  <Pressable
                    key={index}
                    accessibilityRole="button"
                    onPress={() => {
                      setQuestionIndex(index);
                      setPaletteVisible(false);
                    }}
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 10,
                      backgroundColor: answered
                        ? colors.emerald
                        : isMarked
                          ? colors.primary
                          : colors.slate100,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: answered || isMarked ? colors.onPrimary : colors.text,
                        fontWeight: '800',
                        fontSize: 11,
                      }}
                    >
                      {index + 1}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        transparent
        visible={submitVisible}
        animationType="fade"
        onRequestClose={() => setSubmitVisible(false)}
      >
        <Pressable
          onPress={() => setSubmitVisible(false)}
          style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: spacing.lg }}
        >
          <Pressable style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg }}>
            <SectionTitle>Submit Test Confirmation</SectionTitle>
            <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 8 }}>
              Answered: {Object.keys(answers).length} • Marked: {marked.length} • Unanswered:{' '}
              {100 - Object.keys(answers).length}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
              <PrimaryButton
                label="Resume"
                variant="secondary"
                onPress={() => setSubmitVisible(false)}
                style={{ flex: 1 }}
              />
              <PrimaryButton
                label="Confirm Submit"
                onPress={() => {
                  setSubmitVisible(false);
                  setSeconds(0);
                  router.push(screenHref('G14'));
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}
