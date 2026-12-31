import type { ReactNode } from 'react';
import {
  Image,
  type ImageSourcePropType,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppBackButton } from '../../../components/navigation/AppBackButton';
import { LanguageToggle } from '../../../components/ui/AppPrimitives';
import { useTranslation } from '../../../i18n';
import { useAppTheme } from '../../../theme';

const BRAND_LOGO = require('../../../../assets/logo-mark.png') as ImageSourcePropType;

const BRAND_PALETTE = {
  navyDark: '#102A6B',
  royalBlue: '#1B439B',
  cobalt: '#2563EB',
  lightTint: '#EEF4FF',
  gold: '#F59E0B',
  cardBg: '#FFFFFF',
  textPrimary: '#102A6B',
  textSecondary: '#5B6B84',
} as const;

function EducationalIllustrations() {
  return (
    <View pointerEvents="none" style={styles.illustrationLayer}>
      {/* Soft circular glow accents */}
      <View style={[styles.glowCircle, styles.glowTopRight]} />
      <View style={[styles.glowCircle, styles.glowMidLeft]} />

      {/* 1. Open Book (top-right behind copy) */}
      <View style={styles.bookIllustration}>
        <View style={styles.bookCover}>
          <View style={styles.bookSpine} />
          <View style={styles.bookLines}>
            <View style={styles.bookLineShort} />
            <View style={styles.bookLineLong} />
            <View style={styles.bookLineLong} />
          </View>
        </View>
      </View>

      {/* 2. Graduation Cap (mid-left) */}
      <View style={styles.capIllustration}>
        <View style={styles.capTop} />
        <View style={styles.capBase} />
      </View>

      {/* 3. Pencil (upper-center-right) */}
      <View style={styles.pencilIllustration}>
        <View style={styles.pencilBody} />
        <View style={styles.pencilTip} />
      </View>

      {/* 4. Academic Achievement Badge (mid-right above card transition) */}
      <View style={styles.badgeIllustration}>
        <View style={styles.badgeOuter}>
          <View style={styles.badgeInner} />
        </View>
      </View>
    </View>
  );
}

export function AuthLayout({
  title,
  subtitle,
  showBack = false,
  onBack,
  children,
}: {
  title: string;
  subtitle: string;
  showBack?: boolean;
  onBack?: () => void;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { dark, colors, layout, spacing } = useAppTheme();
  const { t } = useTranslation();
  const isWide = width >= layout.sidebarBreakpoint;

  const headerGradient = dark
    ? (['#0B1120', '#102A6B', '#1B439B'] as const)
    : ([BRAND_PALETTE.navyDark, BRAND_PALETTE.royalBlue, BRAND_PALETTE.cobalt] as const);

  const cardBg = dark ? colors.surface : BRAND_PALETTE.cardBg;
  const headingColor = dark ? colors.text : BRAND_PALETTE.textPrimary;
  const subtitleColor = dark ? colors.secondary : BRAND_PALETTE.textSecondary;

  return (
    <View style={[styles.root, { backgroundColor: dark ? colors.canvas : BRAND_PALETTE.royalBlue }]}>
      <StatusBar style="light" />

      <LinearGradient
        colors={headerGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.flex}
      >
        <EducationalIllustrations />

        <SafeAreaView style={styles.flex} edges={['top', 'left', 'right']}>
          <KeyboardAvoidingView
            style={styles.flex}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          >
            <ScrollView
              contentContainerStyle={styles.scrollContent}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              bounces={false}
            >
              <View style={[styles.innerShell, { maxWidth: isWide ? 540 : 480 }]}>
                {/* Upper logo-derived blue section */}
                <View style={[styles.upperSection, { paddingHorizontal: spacing.lg }]}>
                  <View style={styles.topBar}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                      {showBack ? (
                        <AppBackButton variant="onDark" onPress={onBack} fallbackHref="/login" />
                      ) : null}
                      <View style={styles.identityWrap}>
                        <View style={styles.identityTitleRow}>
                          <View style={styles.goldDot} />
                          <Text style={styles.identityText}>{t('common.brandName')}</Text>
                        </View>
                        <Text style={styles.identitySub}>{t('common.tagline')}</Text>
                      </View>
                    </View>
                    <LanguageToggle />
                  </View>

                  <View style={styles.heroCopy}>
                    <Text style={styles.heroTitle}>{t('auth.heroTitle')}</Text>
                    <Text style={styles.heroSubtitle}>{t('auth.heroSubtitle')}</Text>
                  </View>
                </View>

                {/* White login card rising from bottom with large circular logo at transition */}
                <View
                  style={[
                    styles.card,
                    {
                      backgroundColor: cardBg,
                      paddingHorizontal: spacing.xl,
                      paddingBottom: Math.max(34, insets.bottom + 24),
                    },
                  ]}
                >
                  <View style={styles.logoBridgeWrap}>
                    <View
                      style={[
                        styles.logoBadge,
                        {
                          backgroundColor: '#FFFFFF',
                          borderColor: dark ? colors.border : BRAND_PALETTE.lightTint,
                        },
                      ]}
                    >
                      <Image
                        source={BRAND_LOGO}
                        resizeMode="contain"
                        accessibilityLabel={t('common.brandName')}
                        style={styles.logoImage}
                      />
                    </View>
                  </View>

                  <View style={styles.welcomeSection}>
                    <Text style={[styles.title, { color: headingColor }]}>{title}</Text>
                    <Text style={[styles.subtitle, { color: subtitleColor }]}>{subtitle}</Text>
                  </View>

                  {children}
                </View>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  innerShell: {
    flexGrow: 1,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'space-between',
  },
  illustrationLayer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
  },
  glowCircle: {
    position: 'absolute',
    borderRadius: 999,
    backgroundColor: 'rgba(238, 244, 255, 0.1)',
  },
  glowTopRight: {
    width: 230,
    height: 230,
    top: -65,
    right: -55,
  },
  glowMidLeft: {
    width: 160,
    height: 160,
    top: 120,
    left: -60,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  bookIllustration: {
    position: 'absolute',
    top: 96,
    right: 22,
    opacity: 0.07,
    transform: [{ rotate: '12deg' }],
  },
  bookCover: {
    width: 64,
    height: 48,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    flexDirection: 'row',
    overflow: 'hidden',
  },
  bookSpine: {
    width: 9,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
  },
  bookLines: {
    flex: 1,
    padding: 8,
    justifyContent: 'center',
    gap: 5,
  },
  bookLineShort: {
    width: '60%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  bookLineLong: {
    width: '90%',
    height: 3,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  capIllustration: {
    position: 'absolute',
    top: 176,
    left: 24,
    opacity: 0.07,
    alignItems: 'center',
    transform: [{ rotate: '-10deg' }],
  },
  capTop: {
    width: 42,
    height: 18,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
  },
  capBase: {
    width: 24,
    height: 11,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
    borderWidth: 2,
    borderTopWidth: 0,
    borderColor: '#FFFFFF',
  },
  pencilIllustration: {
    position: 'absolute',
    top: 66,
    right: 118,
    opacity: 0.07,
    flexDirection: 'row',
    alignItems: 'center',
    transform: [{ rotate: '-32deg' }],
  },
  pencilBody: {
    width: 34,
    height: 10,
    borderRadius: 3,
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
  },
  pencilTip: {
    width: 8,
    height: 8,
    borderTopRightRadius: 4,
    borderBottomRightRadius: 4,
    borderWidth: 1.8,
    borderLeftWidth: 0,
    borderColor: '#FFFFFF',
  },
  badgeIllustration: {
    position: 'absolute',
    top: 174,
    right: 34,
    opacity: 0.07,
  },
  badgeOuter: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 1.8,
    borderColor: '#FFFFFF',
  },
  upperSection: {
    paddingTop: 10,
    paddingBottom: 96,
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  identityWrap: {
    gap: 2,
    flexShrink: 1,
  },
  identityTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  goldDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: BRAND_PALETTE.gold,
  },
  identityText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  identitySub: {
    color: BRAND_PALETTE.lightTint,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.3,
  },
  heroCopy: {
    marginTop: 20,
    gap: 6,
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  heroSubtitle: {
    color: BRAND_PALETTE.lightTint,
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  card: {
    flexGrow: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingTop: 62,
    paddingBottom: 34,
    shadowColor: '#0B1120',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 6,
  },
  logoBridgeWrap: {
    alignItems: 'center',
    marginTop: -136,
    marginBottom: 10,
  },
  logoBadge: {
    width: 148,
    height: 148,
    borderRadius: 74,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: '#102A6B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    elevation: 6,
  },
  logoImage: {
    width: 136,
    height: 136,
  },
  welcomeSection: {
    marginBottom: 20,
    alignItems: 'center',
  },
  title: {
    fontSize: 25,
    lineHeight: 32,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 6,
    textAlign: 'center',
  },
});
