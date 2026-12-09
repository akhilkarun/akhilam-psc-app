import { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Card } from '../../components/ui/AppPrimitives';
import { screenHref } from '../../config/routes';
import { useAppTheme } from '../../theme';

export function OfflineDownloadsScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const [downloadProgress, setDownloadProgress] = useState(68);

  useEffect(() => {
    const timer = setInterval(() => {
      setDownloadProgress((value) => (value >= 100 ? 100 : value + 4));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
      <Card style={{ backgroundColor: colors.infoBg, borderColor: colors.infoBorder }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>
            Downloading SI Prelims 2023
          </Text>
          <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '900' }}>{downloadProgress}%</Text>
        </View>
        <View
          style={{
            height: 8,
            backgroundColor: colors.surface,
            borderRadius: radius.full,
            marginTop: 10,
            overflow: 'hidden',
          }}
        >
          <View
            style={{ width: `${downloadProgress}%`, height: '100%', backgroundColor: colors.cobalt }}
          />
        </View>
      </Card>

      <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 4 }}>
        Downloaded Offline
      </Text>

      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>LDC 2024 — Various Depts</Text>
          <Text style={{ color: colors.emerald, fontSize: 10, marginTop: 3 }}>✓ Ready Offline • 4.8 MB</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(screenHref('E5'))}
          style={{ backgroundColor: colors.primary, borderRadius: radius.md, padding: 10 }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '800' }}>Open PDF</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}
