import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Check, Moon, Smartphone, Sun } from 'lucide-react-native';
import { AppBackButton } from '../../components/navigation/AppBackButton';
import { useAppStore } from '../../store/appStore';
import {
  THEME_LIST,
  type ThemeDefinition,
  type ThemeId,
  type ThemeMode,
  useAppTheme,
} from '../../theme';

const MODE_OPTIONS: readonly {
  mode: ThemeMode;
  labelEn: string;
  labelMl: string;
  Icon: typeof Sun;
}[] = [
  { mode: 'light', labelEn: 'Light', labelMl: 'ലൈറ്റ്', Icon: Sun },
  { mode: 'dark', labelEn: 'Dark', labelMl: 'ഡാർക്ക്', Icon: Moon },
  { mode: 'system', labelEn: 'System', labelMl: 'സിസ്റ്റം', Icon: Smartphone },
];

export function AppearanceScreen() {
  const {
    themeId,
    themeMode,
    dark,
    statusBarStyle,
    colors,
    definition,
    radius,
    spacing,
    setThemeId,
    setThemeMode,
  } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const handleSelectTheme = (nextId: ThemeId) => {
    setThemeId(nextId);
  };

  const handleSelectMode = (nextMode: ThemeMode) => {
    setThemeMode(nextMode);
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.canvas }}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={statusBarStyle} />

      <View
        style={[
          styles.header,
          {
            backgroundColor: colors.headerBg,
            borderBottomColor: colors.headerBorder,
          },
        ]}
      >
        <AppBackButton />
        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{ color: colors.headerText, fontSize: 18, fontWeight: '700', letterSpacing: -0.2 }}
          >
            {isMl ? 'തീം & രൂപകൽപ്പന' : 'Appearance'}
          </Text>
          <Text
            numberOfLines={1}
            style={{ color: colors.secondary, fontSize: 12, marginTop: 1 }}
          >
            {isMl
              ? 'പഠനത്തിന് അനുയോജ്യമായ വർണ്ണതീം തിരഞ്ഞെടുക്കുക'
              : 'Choose a reading palette for your study space'}
          </Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{
          padding: spacing.lg,
          paddingBottom: spacing.xxl,
          gap: spacing.xl,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Live Interactive Preview Stage */}
        <View style={{ gap: spacing.sm }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            {isMl ? 'തത്സമയ പ്രിവ്യൂ' : 'Live Preview'}
          </Text>

          <View
            accessibilityLabel={
              isMl
                ? `തത്സമയ തീം പ്രിവ്യൂ: ${definition.nameMl}`
                : `Live preview of ${definition.name}`
            }
            style={[
              styles.previewStage,
              {
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                borderRadius: radius.lg,
              },
            ]}
          >
            {/* Simulated mini header bar */}
            <View
              style={[
                styles.previewTopBar,
                { borderBottomColor: colors.divider },
              ]}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: colors.primary,
                  }}
                />
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 12,
                    fontWeight: '700',
                    letterSpacing: 0.2,
                  }}
                >
                  AKHILAM PSC
                </Text>
              </View>
              <View
                style={{
                  backgroundColor: colors.accentSoft,
                  paddingHorizontal: 8,
                  paddingVertical: 3,
                  borderRadius: radius.pill,
                }}
              >
                <Text
                  style={{
                    color: colors.accent,
                    fontSize: 11,
                    fontWeight: '700',
                  }}
                >
                  {isMl ? '12 ദിവസം' : '12d streak'}
                </Text>
              </View>
            </View>

            {/* Simulated study module */}
            <View style={{ padding: 14, gap: 10 }}>
              <Text
                style={{
                  color: colors.primary,
                  fontSize: 11,
                  fontWeight: '700',
                  letterSpacing: 0.4,
                }}
              >
                {isMl ? 'കേരള ചരിത്രം · അധ്യായം 4' : 'KERALA HISTORY · CHAPTER 4'}
              </Text>
              <Text
                style={{
                  color: colors.text,
                  fontSize: 16,
                  fontWeight: '700',
                  lineHeight: isMl ? 25 : 22,
                }}
              >
                {isMl
                  ? 'നവോത്ഥാന പ്രസ്ഥാനങ്ങളും സാമൂഹ്യ പരിഷ്കരണവും'
                  : 'Renaissance Movements & Social Reform'}
              </Text>

              {/* Progress bar */}
              <View style={{ gap: 5 }}>
                <View
                  style={{
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: colors.surfaceSubtle,
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      width: '68%',
                      height: '100%',
                      borderRadius: 3,
                      backgroundColor: colors.secondaryBrand,
                    }}
                  />
                </View>
                <Text style={{ color: colors.secondary, fontSize: 11.5 }}>
                  {isMl ? '68% പൂർത്തിയായി · 14 മിനിറ്റ് ബാക്കി' : '68% complete · 14 mins left'}
                </Text>
              </View>

              {/* Simulated action row */}
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
                <View
                  style={{
                    flex: 1,
                    backgroundColor: colors.buttonPrimaryBg,
                    borderRadius: radius.button,
                    paddingVertical: 9,
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: colors.buttonPrimaryText,
                      fontSize: 12.5,
                      fontWeight: '700',
                    }}
                  >
                    {isMl ? 'തുടരുക' : 'Continue Reading'}
                  </Text>
                </View>
                <View
                  style={{
                    paddingHorizontal: 14,
                    backgroundColor: colors.buttonSecondaryBg,
                    borderWidth: 1,
                    borderColor: colors.buttonSecondaryBorder,
                    borderRadius: radius.button,
                    justifyContent: 'center',
                  }}
                >
                  <Text
                    style={{
                      color: colors.buttonSecondaryText,
                      fontSize: 12.5,
                      fontWeight: '600',
                    }}
                  >
                    {isMl ? 'ക്വിസ്' : 'Quiz'}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>

        {/* Display Mode Selector (Light / Dark / System) */}
        <View style={{ gap: spacing.sm }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            {isMl ? 'ഡിസ്‌പ്ലേ മോഡ്' : 'Display Mode'}
          </Text>
          <View
            accessibilityRole="radiogroup"
            style={[
              styles.segmentedWrap,
              {
                backgroundColor: colors.surfaceSubtle,
                borderColor: colors.border,
                borderRadius: radius.md,
              },
            ]}
          >
            {MODE_OPTIONS.map(({ mode, labelEn, labelMl, Icon }) => {
              const selected = themeMode === mode;
              return (
                <Pressable
                  key={mode}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={isMl ? labelMl : labelEn}
                  onPress={() => handleSelectMode(mode)}
                  style={({ pressed }) => [
                    styles.segmentedItem,
                    {
                      borderRadius: radius.sm,
                      backgroundColor: selected ? colors.surface : 'transparent',
                      borderColor: selected ? colors.border : 'transparent',
                      borderWidth: selected ? 1 : 0,
                      opacity: pressed ? 0.8 : 1,
                    },
                  ]}
                >
                  <Icon
                    size={16}
                    color={selected ? colors.primary : colors.secondary}
                    strokeWidth={selected ? 2.2 : 1.75}
                  />
                  <Text
                    style={{
                      color: selected ? colors.text : colors.secondary,
                      fontSize: 13,
                      fontWeight: selected ? '700' : '500',
                    }}
                  >
                    {isMl ? labelMl : labelEn}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Theme Collection Gallery */}
        <View style={{ gap: spacing.md }}>
          <Text
            style={{
              color: colors.textMuted,
              fontSize: 11,
              fontWeight: '700',
              letterSpacing: 0.8,
              textTransform: 'uppercase',
            }}
          >
            {isMl ? 'വർണ്ണതീമുകൾ' : 'Study Palettes'}
          </Text>

          <View accessibilityRole="radiogroup" style={{ gap: spacing.md }}>
            {THEME_LIST.map((theme: ThemeDefinition) => {
              const selected = themeId === theme.id;
              const palette = dark ? theme.dark : theme.light;
              const swatches = [
                { key: 'primary', hex: palette.primary },
                { key: 'secondary', hex: palette.secondaryBrand },
                { key: 'accent', hex: palette.accent },
                { key: 'canvas', hex: palette.canvas },
                { key: 'surface', hex: palette.surface },
              ];

              return (
                <Pressable
                  key={theme.id}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${theme.name}. ${selected ? 'Selected' : 'Tap to apply'}`}
                  onPress={() => handleSelectTheme(theme.id)}
                  style={({ pressed }) => [
                    styles.themePlate,
                    {
                      backgroundColor: colors.surface,
                      borderColor: selected ? palette.primary : colors.border,
                      borderWidth: selected ? 2 : 1,
                      borderRadius: radius.lg,
                      opacity: pressed ? 0.92 : 1,
                    },
                  ]}
                >
                  {/* Palette Color Strip */}
                  <View
                    style={[
                      styles.swatchStrip,
                      {
                        borderBottomColor: colors.divider,
                      },
                    ]}
                  >
                    {swatches.map((swatch, idx) => (
                      <View
                        key={swatch.key}
                        style={{
                          flex: idx === 0 ? 2.2 : idx === 1 ? 1.4 : 1,
                          height: '100%',
                          backgroundColor: swatch.hex,
                        }}
                      />
                    ))}
                  </View>

                  <View style={styles.themeMeta}>
                    <View style={{ flex: 1, gap: 4 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text
                          style={{
                            color: colors.text,
                            fontSize: 15.5,
                            fontWeight: '700',
                            flexShrink: 1,
                          }}
                        >
                          {isMl ? theme.nameMl : theme.name}
                        </Text>
                      </View>
                      <Text
                        style={{
                          color: palette.primary,
                          fontSize: 11.5,
                          fontWeight: '600',
                          letterSpacing: 0.2,
                        }}
                      >
                        {theme.tagline}
                      </Text>
                      <Text
                        style={{
                          color: colors.secondary,
                          fontSize: 13,
                          lineHeight: isMl ? 20 : 18.5,
                          marginTop: 2,
                        }}
                      >
                        {isMl ? theme.descriptionMl : theme.description}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.checkCircle,
                        selected
                          ? {
                              backgroundColor: palette.buttonPrimaryBg,
                              borderColor: palette.buttonPrimaryBg,
                            }
                          : {
                              backgroundColor: 'transparent',
                              borderColor: colors.borderStrong,
                            },
                      ]}
                    >
                      {selected ? (
                        <Check size={14} color="#FFFFFF" strokeWidth={2.75} />
                      ) : null}
                    </View>
                  </View>

                  {selected ? (
                    <View
                      style={[
                        styles.activeFooter,
                        {
                          backgroundColor: palette.primarySoft,
                          borderTopColor: colors.divider,
                        },
                      ]}
                    >
                      <Text
                        style={{
                          color: palette.primary,
                          fontSize: 11.5,
                          fontWeight: '700',
                        }}
                      >
                        {isMl ? '✓ നിലവിൽ ഉപയോഗിക്കുന്ന തീം' : '✓ Currently active across the app'}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <Text
          style={{
            color: colors.textMuted,
            fontSize: 12,
            lineHeight: 18,
            textAlign: 'center',
            paddingHorizontal: spacing.md,
          }}
        >
          {isMl
            ? 'നിങ്ങളുടെ തീം തിരഞ്ഞെടുപ്പ് ഈ ഉപകരണത്തിൽ ഉടനടി സംരക്ഷിക്കപ്പെടുന്നു. ഇന്റർനെറ്റ് ആവശ്യമില്ല.'
            : 'Your theme choice applies instantly and is saved on this device automatically.'}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  previewStage: {
    borderWidth: 1,
    overflow: 'hidden',
  },
  previewTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  segmentedWrap: {
    flexDirection: 'row',
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  segmentedItem: {
    flex: 1,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  themePlate: {
    overflow: 'hidden',
  },
  swatchStrip: {
    height: 36,
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  themeMeta: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    padding: 14,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  activeFooter: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
