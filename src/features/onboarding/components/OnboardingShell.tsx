import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { ChevronLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppTheme } from '../../../theme';

type OnboardingShellProps = {
  step: number;
  totalSteps?: number;
  kicker: string;
  title: string;
  subtitle: string;
  onBack?: () => void;
  canGoBack?: boolean;
  onSkip?: () => void;
  skipLabel?: string;
  ctaLabel: string;
  ctaDisabled?: boolean;
  onCtaPress: () => void;
  secondaryCtaLabel?: string;
  onSecondaryCtaPress?: () => void;
  isFinalStep?: boolean;
  hideHeaderCopy?: boolean;
  children: ReactNode;
};

export function OnboardingShell({
  step,
  totalSteps = 9,
  kicker,
  title,
  subtitle,
  onBack,
  canGoBack = true,
  onSkip,
  skipLabel = 'Skip',
  ctaLabel,
  ctaDisabled = false,
  onCtaPress,
  secondaryCtaLabel,
  onSecondaryCtaPress,
  isFinalStep = false,
  hideHeaderCopy = false,
  children,
}: OnboardingShellProps) {
  const { dark, colors } = useAppTheme();

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F4F7FB' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          disabled={!canGoBack || !onBack}
          onPress={onBack}
          style={({ pressed }) => [
            styles.backBtn,
            {
              backgroundColor: dark ? colors.surface : 'rgba(255,255,255,0.92)',
              borderColor: dark ? colors.border : 'rgba(226,232,240,0.9)',
              opacity: !canGoBack || !onBack ? 0.3 : pressed ? 0.8 : 1,
            },
          ]}
        >
          <ChevronLeft size={20} color={dark ? colors.text : '#17105F'} strokeWidth={2.4} />
        </Pressable>

        <View
          style={styles.segRow}
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 1, max: totalSteps, now: step }}
        >
          {Array.from({ length: totalSteps }, (_, idx) => {
            const segNum = idx + 1;
            const isFilled = segNum <= step;
            const isCurrent = segNum === step;
            return (
              <View
                key={segNum}
                style={[
                  styles.segTrack,
                  {
                    height: isCurrent ? 6 : 5,
                    backgroundColor: dark ? '#27324A' : '#DDE5F0',
                  },
                ]}
              >
                {isFilled ? (
                  <LinearGradient
                    colors={['#109CB0', '#08B9C6']}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.segFill}
                  />
                ) : null}
              </View>
            );
          })}
        </View>

        {onSkip ? (
          <Pressable
            accessibilityRole="button"
            onPress={onSkip}
            style={({ pressed }) => [
              styles.skipBtn,
              {
                backgroundColor: dark ? 'rgba(16,156,176,0.18)' : 'rgba(16,156,176,0.09)',
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Text style={styles.skipText}>{skipLabel}</Text>
          </Pressable>
        ) : (
          <View style={styles.skipSpacer} />
        )}
      </View>

      {/* Scrollable Body */}
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.bodyContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!hideHeaderCopy ? (
          <View style={styles.headerBlock}>
            <View
              style={[
                styles.kickerPill,
                { backgroundColor: dark ? 'rgba(16,156,176,0.18)' : '#E6F7F9' },
              ]}
            >
              <Text style={styles.kickerText}>{kicker.toUpperCase()}</Text>
            </View>
            <Text style={[styles.title, { color: dark ? colors.text : '#17105F' }]}>{title}</Text>
            <Text style={[styles.subtitle, { color: dark ? colors.secondary : '#64748B' }]}>
              {subtitle}
            </Text>
          </View>
        ) : null}

        {children}
      </ScrollView>

      {/* Sticky Footer */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: dark ? 'rgba(15,23,42,0.92)' : 'rgba(255,255,255,0.94)',
            borderTopColor: dark ? colors.border : 'rgba(226,232,240,0.85)',
          },
        ]}
      >
        {secondaryCtaLabel && onSecondaryCtaPress ? (
          <Pressable
            accessibilityRole="button"
            onPress={onSecondaryCtaPress}
            style={({ pressed }) => [
              styles.secondaryBtn,
              {
                backgroundColor: dark ? colors.surface : '#F1F5F9',
                borderColor: dark ? colors.border : '#E2E8F0',
                opacity: pressed ? 0.82 : 1,
              },
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: dark ? colors.text : '#17105F' }]}>
              {secondaryCtaLabel}
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: ctaDisabled }}
          disabled={ctaDisabled}
          onPress={onCtaPress}
          style={({ pressed }) => [
            styles.primaryBtnWrap,
            { opacity: ctaDisabled ? 0.55 : pressed ? 0.9 : 1 },
          ]}
        >
          <LinearGradient
            colors={
              isFinalStep
                ? ['#FF8200', '#EA580C']
                : ['#17105F', '#251B8C', '#126F94']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.primaryBtn}
          >
            <Text style={styles.primaryBtnText}>{ctaLabel}</Text>
          </LinearGradient>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 8,
    minHeight: 58,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  segTrack: {
    flex: 1,
    borderRadius: 99,
    overflow: 'hidden',
  },
  segFill: {
    width: '100%',
    height: '100%',
    borderRadius: 99,
  },
  skipBtn: {
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  skipText: {
    color: '#109CB0',
    fontSize: 12.5,
    fontWeight: '700',
  },
  skipSpacer: {
    width: 40,
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    flexGrow: 1,
  },
  headerBlock: {
    marginBottom: 16,
  },
  kickerPill: {
    alignSelf: 'flex-start',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 8,
  },
  kickerText: {
    color: '#109CB0',
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 6,
  },
  footer: {
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 18,
    borderTopWidth: 1,
  },
  secondaryBtn: {
    minHeight: 54,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryBtnWrap: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
  },
  primaryBtn: {
    minHeight: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
