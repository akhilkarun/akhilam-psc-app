import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function OnboardingPreferencesScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const [selectedLevel, setSelectedLevel] = useState(0);
  const [selectedTime, setSelectedTime] = useState(1);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
      <Card>
        <SectionTitle>Primary study language</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
          <PrimaryButton
            label="മലയാളം ✓"
            variant={language === 'ml' ? 'primary' : 'secondary'}
            onPress={() => setLanguage('ml')}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label="English"
            variant={language === 'en' ? 'primary' : 'secondary'}
            onPress={() => setLanguage('en')}
            style={{ flex: 1 }}
          />
        </View>
      </Card>

      <Card>
        <SectionTitle>Target exam level</SectionTitle>
        {['Degree Level', '10th Level', 'Plus Two Level'].map((label, index) => {
          const active = selectedLevel === index;
          return (
            <Pressable
              key={label}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              onPress={() => setSelectedLevel(index)}
              style={{
                marginTop: 8,
                padding: 12,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: active ? colors.cobalt : colors.border,
                backgroundColor: active ? colors.infoBg : colors.surface,
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}
            >
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: active ? '800' : '500' }}>
                {label}
              </Text>
              <Text style={{ color: colors.primary }}>{active ? '✓' : '+'}</Text>
            </Pressable>
          );
        })}
      </Card>

      <Card>
        <SectionTitle>Daily study time</SectionTitle>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          {['30m', '1 Hr', '2 Hrs', '3+ Hrs'].map((time, index) => {
            const active = selectedTime === index;
            return (
              <Pressable
                key={time}
                accessibilityRole="radio"
                accessibilityState={{ selected: active }}
                onPress={() => setSelectedTime(index)}
                style={{
                  flex: 1,
                  alignItems: 'center',
                  paddingVertical: 10,
                  borderRadius: radius.md,
                  backgroundColor: active ? colors.saffron : colors.slate100,
                }}
              >
                <Text style={{ color: active ? colors.onPrimary : colors.text, fontSize: 11, fontWeight: '800' }}>
                  {time}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <PrimaryButton
        label="Complete Setup & Continue"
        onPress={() => {
          completeOnboarding();
          router.push(screenHref('B1'));
        }}
      />
    </ScrollView>
  );
}
