import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type Href, useRouter } from 'expo-router';
import { ChevronRight, Palette } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import { profileApiService } from './services/profileApiService';

const SPEEDS = ['0.75x', '1.0x', '1.25x', '1.5x'] as const;

export function AppPreferencesScreen() {
  const router = useRouter();
  const { colors, definition, dark, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  const isMl = language === 'ml';

  const [bilingualSubtitles, setBilingualSubtitles] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<(typeof SPEEDS)[number]>('1.0x');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const handleLanguageSwitch = (next: 'ml' | 'en') => {
    setLanguage(next);
    setSavedToast(next === 'ml' ? 'ഭാഷ മലയാളത്തിലേക്ക് മാറ്റി.' : 'Language preference updated.');
    profileApiService.updatePreferences({ language: next }).catch(() => undefined);
  };

  const handleThemeToggle = () => {
    const nextTheme = dark ? 'light' : 'dark';
    toggleTheme();
    setSavedToast(isMl ? 'ഡിസ്‌പ്ലേ മോഡ് മാറ്റി.' : 'Display mode updated.');
    profileApiService.updatePreferences({ theme: nextTheme }).catch(() => undefined);
  };

  const handleBilingualToggle = (val: boolean) => {
    setBilingualSubtitles(val);
    setSavedToast(isMl ? 'ഉള്ളടക്ക മുൻഗണന സംരക്ഷിച്ചു.' : 'Content display preference updated.');
    profileApiService
      .updatePreferences({ content_language: val ? 'both' : language })
      .catch(() => undefined);
  };

  const handleWifiToggle = (val: boolean) => {
    setWifiOnly(val);
    AsyncStorage.setItem('akhilam_wifi_only_downloads', val ? '1' : '0').catch(() => undefined);
    setSavedToast(isMl ? 'ഡൗൺലോഡ് മുൻഗണന സംരക്ഷിച്ചു.' : 'Download preference saved.');
  };

  const handleSpeedSelect = (spd: (typeof SPEEDS)[number]) => {
    setAudioSpeed(spd);
    AsyncStorage.setItem('akhilam_default_audio_speed', spd).catch(() => undefined);
    setSavedToast(isMl ? `ഓഡിയോ വേഗത ${spd} ആയി സജ്ജമാക്കി.` : `Default audio speed set to ${spd}.`);
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <AppHeader
        title={isMl ? 'ക്രമീകരണങ്ങൾ' : 'Settings'}
        subtitle={isMl ? 'ഭാഷ, തീം, ഓഡിയോ & ഡൗൺലോഡ്' : 'Language, Appearance, Audio & Downloads'}
        showBack
        right={<LanguageToggle />}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        {savedToast ? (
          <View
            style={{
              backgroundColor: colors.successBg,
              borderColor: colors.successBorder,
              borderWidth: 1,
              borderRadius: radius.md,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: colors.successText, fontSize: 13, fontWeight: '600' }}>
              {savedToast}
            </Text>
          </View>
        ) : null}

        {/* Appearance Theme Gallery Link */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Open Appearance theme selector"
          onPress={() => router.push('/profile/appearance' as Href)}
          style={({ pressed }) => [
            styles.appearanceRow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <View
            style={[
              styles.iconBox,
              { backgroundColor: colors.primarySoft, borderRadius: radius.md },
            ]}
          >
            <Palette size={20} color={colors.primary} strokeWidth={2} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '700' }}>
              {isMl ? 'തീം & രൂപകൽപ്പന' : 'Appearance'}
            </Text>
            <Text style={{ color: colors.secondary, fontSize: 12.5 }}>
              {isMl ? definition.shortNameMl : definition.shortName}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            {[colors.primary, colors.secondaryBrand, colors.accent].map((hex) => (
              <View
                key={hex}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: 6,
                  backgroundColor: hex,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              />
            ))}
            <ChevronRight size={18} color={colors.textMuted} strokeWidth={1.8} />
          </View>
        </Pressable>

        {/* Grouped Settings */}
        <View
          style={{
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderWidth: 1,
            borderRadius: radius.lg,
            overflow: 'hidden',
          }}
        >
          <View style={[styles.row, styles.divider, { borderBottomColor: colors.divider }]}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
              {isMl ? 'പ്രധാന ഭാഷ' : 'Primary Language'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['ml', 'en'] as const).map((lang) => {
                const active = language === lang;
                return (
                  <Pressable
                    key={lang}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => handleLanguageSwitch(lang)}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? colors.buttonPrimaryBg : colors.surfaceSubtle,
                        borderColor: active ? colors.buttonPrimaryBg : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.buttonPrimaryText : colors.text,
                        fontSize: 12,
                        fontWeight: '700',
                      }}
                    >
                      {lang === 'ml' ? 'മലയാളം' : 'English'}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.row, styles.divider, { borderBottomColor: colors.divider }]}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 }}>
              {isMl ? 'PYQ-കളിൽ ദ്വിഭാഷാ ഉപശീർഷകം' : 'Bilingual Subtitles on PYQs'}
            </Text>
            <Switch
              value={bilingualSubtitles}
              onValueChange={handleBilingualToggle}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, styles.divider, { borderBottomColor: colors.divider }]}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 }}>
              {isMl ? 'ഡാർക്ക് മോഡ്' : 'Dark Mode'}
            </Text>
            <Switch
              value={dark}
              onValueChange={handleThemeToggle}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.row, styles.divider, { borderBottomColor: colors.divider }]}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600', flex: 1 }}>
              {isMl ? 'Wi-Fi-യിൽ മാത്രം ഡൗൺലോഡ്' : 'Download Offline Packs on Wi-Fi Only'}
            </Text>
            <Switch
              value={wifiOnly}
              onValueChange={handleWifiToggle}
              trackColor={{ false: colors.borderStrong, true: colors.primary }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={{ padding: 14, gap: 10 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
              {isMl ? 'ഓഡിയോ പ്ലേബാക്ക് വേഗത' : 'Default Audio Playback Speed'}
            </Text>
            <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
              {SPEEDS.map((spd) => {
                const active = audioSpeed === spd;
                return (
                  <Pressable
                    key={spd}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => handleSpeedSelect(spd)}
                    style={[
                      styles.pill,
                      {
                        backgroundColor: active ? colors.buttonPrimaryBg : colors.surfaceSubtle,
                        borderColor: active ? colors.buttonPrimaryBg : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={{
                        color: active ? colors.buttonPrimaryText : colors.text,
                        fontSize: 12.5,
                        fontWeight: '700',
                      }}
                    >
                      {spd}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  appearanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  divider: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  pill: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
});
