import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card, PrimaryButton } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function StudyNotesLibraryScreen() {
  const router = useRouter();
  const { colors, spacing } = useAppTheme();
  const [audioPlaying, setAudioPlaying] = useState(false);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card>
        <Text style={{ color: colors.emerald, fontSize: 9, fontWeight: '900' }}>✓ Verified SCERT v2.4</Text>
        <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900', marginTop: 7 }}>
          ഭാഗം III: മൗലികാവകാശങ്ങൾ
        </Text>
        <Text
          style={{
            color: colors.secondary,
            backgroundColor: colors.amberBg,
            borderLeftWidth: 4,
            borderLeftColor: colors.saffron,
            padding: 10,
            fontSize: 10,
            lineHeight: 17,
            marginTop: 10,
          }}
        >
          Articles 12 to 35 include Fundamental Rights in the Constitution of India.
        </Text>
        <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
          <PrimaryButton
            label="Open PDF"
            onPress={() => router.push(screenHref('E5'))}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            label={audioPlaying ? '⏸ Pause Audio' : '🎧 Audio'}
            variant="secondary"
            onPress={() => setAudioPlaying((prev) => !prev)}
            style={{ flex: 1 }}
          />
        </View>
      </Card>
    </ScrollView>
  );
}
