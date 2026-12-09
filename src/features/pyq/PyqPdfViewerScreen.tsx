import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

export function PyqPdfViewerScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const downloads = useAppStore((state) => state.downloads);
  const toggleDownload = useAppStore((state) => state.toggleDownload);
  const saved = downloads.includes('ldc-2024');

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, flexGrow: 1, gap: 10 }}>
      <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>LDC 2024 Question Paper</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>16 pages • 4.8 MB</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={() => toggleDownload('ldc-2024')}
          style={{
            backgroundColor: saved ? colors.emerald : colors.primary,
            borderRadius: radius.md,
            padding: 10,
          }}
        >
          <Text style={{ color: colors.onPrimary, fontSize: 10, fontWeight: '800' }}>
            {saved ? 'Saved ✓' : 'Save Offline'}
          </Text>
        </Pressable>
      </Card>

      <Card style={{ flex: 1, minHeight: 390, borderColor: colors.slate300 }}>
        <Text
          style={{
            color: colors.secondary,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            paddingBottom: 8,
            fontSize: 10,
          }}
        >
          KERALA PSC • 042/2024 • Page 1 of 16
        </Text>
        <Text style={{ color: colors.text, lineHeight: 22, fontSize: 12, marginTop: 14 }}>
          1. കേരള നവോത്ഥാനത്തിന്റെ പിതാവ് ആരാണ്?{'\n'}A. ചട്ടമ്പിസ്വാമികൾ{'\n'}B. ശ്രീനാരായണ ഗുരു ✓{'\n'}C.
          അയ്യങ്കാളി{'\n'}D. വാഗ്ഭടാനന്ദൻ
        </Text>
        <Text style={{ color: colors.text, lineHeight: 22, fontSize: 12, marginTop: 18 }}>
          2. വൈക്കം സത്യാഗ്രഹം നടന്ന വർഷം?{'\n'}A. 1924 ✓{'\n'}B. 1931{'\n'}C. 1936{'\n'}D. 1921
        </Text>
      </Card>
    </ScrollView>
  );
}
