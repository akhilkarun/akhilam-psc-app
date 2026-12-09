import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

const REGISTRATION_FIELDS = [
  { key: 'name', label: 'Student Full Name', defaultValue: 'Akhil Krishnan' },
  { key: 'district', label: 'Home District', defaultValue: 'Kozhikode' },
  { key: 'qualification', label: 'Highest Qualification', defaultValue: 'B.Sc. Mathematics' },
  { key: 'dob', label: 'Date of Birth', defaultValue: '14 / 05 / 1999' },
] as const;

export function RegisterAccountScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [form, setForm] = useState<Record<string, string>>({
    name: REGISTRATION_FIELDS[0].defaultValue,
    district: REGISTRATION_FIELDS[1].defaultValue,
    qualification: REGISTRATION_FIELDS[2].defaultValue,
    dob: REGISTRATION_FIELDS[3].defaultValue,
  });

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
      <Card style={{ gap: 12 }}>
        {REGISTRATION_FIELDS.map((field) => (
          <View key={field.key}>
            <Text style={{ color: colors.secondary, fontSize: 11, marginBottom: 6 }}>{field.label}</Text>
            <TextInput
              accessibilityLabel={field.label}
              value={form[field.key]}
              onChangeText={(value) => setForm((prev) => ({ ...prev, [field.key]: value }))}
              style={{
                borderWidth: 1,
                borderColor: colors.border,
                borderRadius: radius.md,
                padding: 12,
                color: colors.text,
                fontSize: 12,
              }}
            />
          </View>
        ))}
      </Card>
      <PrimaryButton label="Save Profile & Continue" onPress={() => router.push(screenHref('B7'))} />
    </ScrollView>
  );
}
