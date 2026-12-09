import { useState } from 'react';
import { ScrollView, TextInput } from 'react-native';
import { Card, PrimaryButton, SectionTitle } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function PersonalNotesScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const [title, setTitle] = useState('Important Constitutional Amendments Trick');
  const [notesText, setNotesText] = useState(
    '42nd Amendment (1976) = Mini Constitution\n44th Amendment (1978) = Right to Property removed.',
  );
  const saved = bookmarks.includes('personal-note');

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ borderWidth: 2, borderColor: colors.cobalt }}>
        <SectionTitle>Create / Edit Personal Note</SectionTitle>
        <TextInput
          accessibilityLabel="Note title"
          value={title}
          onChangeText={setTitle}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 10,
            color: colors.text,
            fontSize: 11,
            marginTop: 10,
          }}
        />
        <TextInput
          accessibilityLabel="Note content"
          value={notesText}
          onChangeText={setNotesText}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: radius.md,
            padding: 10,
            color: colors.text,
            fontSize: 11,
            marginTop: 8,
            minHeight: 90,
          }}
        />
        <PrimaryButton
          label={saved ? 'Personal Note Saved ✓' : 'Save Personal Note'}
          onPress={() => toggleBookmark('personal-note')}
          style={{ marginTop: 10 }}
        />
      </Card>
    </ScrollView>
  );
}
