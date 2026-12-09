import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, SectionTitle } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function StudyPlannerScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <View style={{ flexDirection: 'row', gap: 5 }}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => {
          const active = index === 2;
          return (
            <View
              key={`${day}-${index}`}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 8,
                borderRadius: radius.md,
                backgroundColor: active ? colors.primary : colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text style={{ color: active ? colors.onPrimary : colors.secondary, fontSize: 9 }}>{day}</Text>
              <Text
                style={{
                  color: active ? colors.onPrimary : colors.text,
                  fontSize: 11,
                  fontWeight: '800',
                  marginTop: 3,
                }}
              >
                {6 + index}
              </Text>
            </View>
          );
        })}
      </View>

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <SectionTitle>Today's Study Plan</SectionTitle>
          <Pressable accessibilityRole="button" onPress={() => router.push(screenHref('H5'))}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>+ Create</Text>
          </Pressable>
        </View>
        <View
          style={{
            backgroundColor: colors.successBg,
            borderRadius: radius.md,
            padding: 10,
            marginTop: 10,
          }}
        >
          <Text style={{ color: colors.successText, fontSize: 11, fontWeight: '700' }}>
            ✓ Morning: Current Affairs • 15m
          </Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(screenHref('H5'))}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 10,
            marginTop: 8,
          }}
        >
          <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>
            ▶ Evening: Kerala Renaissance • 25 PYQs
          </Text>
        </Pressable>
      </Card>

      <Card>
        <SectionTitle>14-Day Streak History</SectionTitle>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
          {Array.from({ length: 14 }).map((_, index) => (
            <View
              key={index}
              style={{ width: 28, height: 12, borderRadius: radius.sm, backgroundColor: colors.emerald }}
            />
          ))}
        </View>
      </Card>
    </ScrollView>
  );
}
