import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { useAppTheme } from '../../theme';

const PRESET_MINUTES = [15, 25, 45] as const;

export function FocusSessionScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const [presetMinutes, setPresetMinutes] = useState<number>(25);
  const [secondsLeft, setSecondsLeft] = useState<number>(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, secondsLeft]);

  const selectPreset = (mins: number) => {
    setRunning(false);
    setPresetMinutes(mins);
    setSecondsLeft(mins * 60);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
      <Card style={{ alignItems: 'center', padding: 22, gap: 12 }}>
        <Text
          style={{
            color: colors.primary,
            backgroundColor: colors.badgeBg,
            borderRadius: radius.full,
            paddingHorizontal: 10,
            paddingVertical: 5,
            fontSize: 10,
            fontWeight: '900',
          }}
        >
          {running ? 'FOCUS SESSION ACTIVE' : secondsLeft === 0 ? 'SESSION COMPLETE' : 'FOCUS TIMER'}
        </Text>

        <Text style={{ color: colors.primary, fontSize: 40, fontWeight: '900' }}>
          {mins}:{secs}
        </Text>

        <View style={{ flexDirection: 'row', gap: 8 }}>
          {PRESET_MINUTES.map((m) => {
            const active = presetMinutes === m;
            return (
              <Pressable
                key={m}
                accessibilityRole="button"
                onPress={() => selectPreset(m)}
                style={{
                  borderWidth: 1,
                  borderColor: active ? colors.primary : colors.border,
                  backgroundColor: active ? colors.infoBg : colors.surface,
                  borderRadius: radius.md,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                }}
              >
                <Text style={{ color: active ? colors.primary : colors.text, fontSize: 11, fontWeight: '800' }}>
                  {m}m
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={{ flexDirection: 'row', gap: 8, width: '100%' }}>
          <PrimaryButton
            label={running ? 'Pause' : secondsLeft === 0 ? 'Restart' : 'Start'}
            onPress={() => {
              if (secondsLeft === 0) {
                setSecondsLeft(presetMinutes * 60);
                setRunning(true);
              } else {
                setRunning((prev) => !prev);
              }
            }}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="Reset"
            variant="secondary"
            onPress={() => {
              setRunning(false);
              setSecondsLeft(presetMinutes * 60);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </Card>
    </ScrollView>
  );
}
