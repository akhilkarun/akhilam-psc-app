import { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/StateViews';
import { AppHeader, LanguageToggle } from '../../../components/ui/AppPrimitives';
import { useTranslation } from '../../../i18n';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useBootstrapStore } from '../../../stores/bootstrapStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { OnboardingFooter } from '../components/OnboardingFooter';
import { type ExamDomainItem, onboardingApiService } from '../services/onboardingApiService';

export function ExamDomainsScreen() {
  const router = useRouter();
  const { dark, colors, spacing } = useAppTheme();
  const { language } = useTranslation();

  const bootstrapDomains = useBootstrapStore((state) => state.data?.exam_domains);
  const selectedDomainSlug = useOnboardingStore((state) => state.selectedDomainSlug);
  const setSelectedDomain = useOnboardingStore((state) => state.setSelectedDomain);

  const [domains, setDomains] = useState<ExamDomainItem[]>(() =>
    (bootstrapDomains ?? []).map((d) => ({
      id: d.id,
      slug: d.slug,
      code: d.code,
      launch_status: d.launch_status,
      name_en: d.name_en,
      name_ml: d.name_ml,
    })),
  );
  const [loading, setLoading] = useState(domains.length === 0);
  const [error, setError] = useState<string | null>(null);

  const loadDomains = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await onboardingApiService.fetchExamDomains();
      setDomains(list);
      if (!selectedDomainSlug) {
        const firstLive = list.find((d) => d.launch_status === 'live') ?? list[0];
        if (firstLive) {
          setSelectedDomain(firstLive.id, firstLive.slug);
        }
      }
    } catch (err) {
      if (domains.length === 0) {
        setError((err as ApiError).message || 'Unable to load exam domains.');
      }
    } finally {
      setLoading(false);
    }
  }, [domains.length, selectedDomainSlug, setSelectedDomain]);

  useEffect(() => {
    if (bootstrapDomains && bootstrapDomains.length > 0) {
      const mapped = bootstrapDomains.map((d) => ({
        id: d.id,
        slug: d.slug,
        code: d.code,
        launch_status: d.launch_status,
        name_en: d.name_en,
        name_ml: d.name_ml,
      }));
      setDomains(mapped);
      setLoading(false);
      if (!selectedDomainSlug) {
        const firstLive = mapped.find((d) => d.launch_status === 'live') ?? mapped[0];
        if (firstLive) {
          setSelectedDomain(firstLive.id, firstLive.slug);
        }
      }
    } else {
      loadDomains().catch(() => undefined);
    }
  }, [bootstrapDomains, loadDomains, selectedDomainSlug, setSelectedDomain]);

  const selectedDomain = domains.find((d) => d.slug === selectedDomainSlug);
  const isSelectedLive = selectedDomain?.launch_status === 'live';

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: dark ? colors.canvas : '#F7F9FC' }]}
      edges={['top', 'bottom', 'left', 'right']}
    >
      <StatusBar style={dark ? 'light' : 'dark'} />

      <AppHeader
        title={language === 'ml' ? 'പരീക്ഷാ മേഖല തിരഞ്ഞെടുക്കുക' : 'Choose Exam Domain'}
        subtitle="Select your primary exam body"
        right={<LanguageToggle />}
      />

      <ScrollView
        style={styles.flex}
        contentContainerStyle={{ padding: spacing.md, gap: 10, flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
      >
        {loading && domains.length === 0 ? (
          <LoadingState message="Loading exam domains..." />
        ) : error && domains.length === 0 ? (
          <ErrorState title="Unable to load domains" message={error} onRetry={loadDomains} />
        ) : domains.length === 0 ? (
          <EmptyState
            title="No exam domains available"
            description="No active exam domains were returned by the server."
            actionLabel="Retry"
            onAction={loadDomains}
          />
        ) : (
          domains.map((domain) => {
            const isSelected = domain.slug === selectedDomainSlug;
            const isLive = domain.launch_status === 'live';
            const title = language === 'ml' ? (domain.name_ml || domain.name_en) : domain.name_en;

            return (
              <Pressable
                key={domain.id}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSelected, disabled: !isLive }}
                disabled={!isLive}
                onPress={() => setSelectedDomain(domain.id, domain.slug)}
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? colors.primary : colors.border,
                    opacity: isLive ? 1 : 0.55,
                  },
                ]}
              >
                <View style={[styles.badge, { backgroundColor: isLive ? colors.primary : colors.secondary }]}>
                  <Text style={styles.badgeText}>{domain.code}</Text>
                </View>
                <View style={styles.infoCol}>
                  <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
                  <Text style={[styles.sub, { color: colors.secondary }]}>
                    {domain.authority_acronym ? `${domain.authority_acronym} • ` : ''}
                    {isLive ? 'Available Now' : 'Coming Soon'}
                  </Text>
                </View>
                {isSelected ? (
                  <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '900' }}>✓</Text>
                ) : null}
              </Pressable>
            );
          })
        )}
      </ScrollView>

      <OnboardingFooter
        summaryLabel="Exam Domain"
        summaryValue={
          selectedDomain
            ? language === 'ml'
              ? selectedDomain.name_ml || selectedDomain.name_en
              : selectedDomain.name_en
            : 'None'
        }
        buttonLabel="Continue →"
        disabled={!selectedDomain || !isSelectedLive}
        onPress={() => router.push('/onboarding/main-target' as Href)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  card: {
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  badge: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '900',
  },
  infoCol: { flex: 1, gap: 3 },
  title: { fontSize: 15, fontWeight: '800' },
  sub: { fontSize: 11, fontWeight: '600' },
});
