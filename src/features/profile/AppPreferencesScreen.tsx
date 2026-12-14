import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import { profileApiService } from './services/profileApiService';

const SPEEDS = ['0.75x', '1.0x', '1.25x', '1.5x'] as const;

export function AppPreferencesScreen() {
  const { colors, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const dark = useAppStore((state) => state.dark);
  const toggleTheme = useAppStore((state) => state.toggleTheme);

  const [bilingualSubtitles, setBilingualSubtitles] = useState(true);
  const [wifiOnly, setWifiOnly] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<(typeof SPEEDS)[number]>('1.0x');
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const handleLanguageSwitch = (next: 'ml' | 'en') => {
    setLanguage(next);
    setSavedToast('Language preference updated.');
    profileApiService.updatePreferences({ language: next }).catch(() => undefined);
  };

  const handleThemeToggle = () => {
    const nextTheme = dark ? 'light' : 'dark';
    toggleTheme();
    setSavedToast('Appearance theme updated.');
    profileApiService.updatePreferences({ theme: nextTheme }).catch(() => undefined);
  };

  const handleBilingualToggle = (val: boolean) => {
    setBilingualSubtitles(val);
    setSavedToast('Content display preference updated.');
    profileApiService.updatePreferences({ content_language: val ? 'both' : language }).catch(() => undefined);
  };

  const handleWifiToggle = (val: boolean) => {
    setWifiOnly(val);
    AsyncStorage.setItem('akhilam_wifi_only_downloads', val ? '1' : '0').catch(() => undefined);
    setSavedToast('Download preference saved.');
  };

  const handleSpeedSelect = (spd: (typeof SPEEDS)[number]) => {
    setAudioSpeed(spd);
    AsyncStorage.setItem('akhilam_default_audio_speed', spd).catch(() => undefined);
    setSavedToast(`Default audio speed set to ${spd}.`);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.canvas }} edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="App Preferences"
        subtitle={language === 'ml' ? 'ഭാഷ, ഓഡിയോ & ഡൗൺലോഡ്' : 'Language, Theme, Audio & Downloads'}
        showBack
        right={<LanguageToggle />}
      />

      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 12 }}>
        {savedToast ? (
          <Card style={{ backgroundColor: colors.successBg, borderColor: colors.successBorder }}>
            <Text style={{ color: colors.successText, fontSize: 12, fontWeight: '700' }}>{savedToast}</Text>
          </Card>
        ) : null}

        <Card style={{ gap: 14 }}>
          <View style={styles.row}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>Primary Language</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['ml', 'en'] as const).map((lang) => (
                <Pressable
                  key={lang}
                  onPress={() => handleLanguageSwitch(lang)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: language === lang ? colors.primary : colors.surface,
                      borderColor: language === lang ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: language === lang ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                    {lang === 'ml' ? 'മലയാളം' : 'English'}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.row}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', flex: 1 }}>
              Show Bilingual Subtitles on PYQs
            </Text>
            <Switch value={bilingualSubtitles} onValueChange={handleBilingualToggle} />
          </View>

          <View style={styles.row}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', flex: 1 }}>
              Dark Theme
            </Text>
            <Switch value={dark} onValueChange={handleThemeToggle} />
          </View>

          <View style={styles.row}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700', flex: 1 }}>
              Download Offline Packs on Wi-Fi Only
            </Text>
            <Switch value={wifiOnly} onValueChange={handleWifiToggle} />
          </View>

          <View style={{ gap: 8 }}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '700' }}>Default Audio Playback Speed</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {SPEEDS.map((spd) => (
                <Pressable
                  key={spd}
                  onPress={() => handleSpeedSelect(spd)}
                  style={[
                    styles.pill,
                    {
                      backgroundColor: audioSpeed === spd ? colors.primary : colors.surface,
                      borderColor: audioSpeed === spd ? colors.primary : colors.border,
                    },
                  ]}
                >
                  <Text style={{ color: audioSpeed === spd ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '700' }}>
                    {spd}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </Card>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
});
