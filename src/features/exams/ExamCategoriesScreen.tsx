import { Pressable, ScrollView, Text } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function ExamCategoriesScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();

  const categories = [
    { title: 'Degree Level', subtitle: 'Secretariat Assistant, SI, University Assistant', color: colors.primary },
    { title: '10th Level', subtitle: 'LDC, LGS, Village Field Assistant', color: colors.saffron },
    { title: 'Plus Two Level', subtitle: 'Civil Excise, Beat Forest Officer, Fireman', color: colors.emerald },
    { title: 'Technical & Teaching', subtitle: 'HSA, Staff Nurse, Overseer', color: colors.secondary },
  ] as const;

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      {categories.map((category) => (
        <Pressable
          key={category.title}
          accessibilityRole="button"
          onPress={() => router.push(screenHref('D7'))}
        >
          <Card style={{ borderLeftWidth: 4, borderLeftColor: category.color }}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{category.title}</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{category.subtitle}</Text>
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
