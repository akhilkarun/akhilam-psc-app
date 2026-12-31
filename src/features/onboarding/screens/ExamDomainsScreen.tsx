import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { Check, Target } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../../components/feedback/StateViews';
import { useTranslation } from '../../../i18n';
import { useOnboardingStore } from '../../../store/onboardingStore';
import { useBootstrapStore } from '../../../stores/bootstrapStore';
import { useAppTheme } from '../../../theme';
import type { ApiError } from '../../../types';
import { FormErrorMessage } from '../../auth/components/FormErrorMessage';
import { OnboardingShell } from '../components/OnboardingShell';
import { type ExamDomainItem, onboardingApiService } from '../services/onboardingApiService';

const DOMAIN_ACCENTS = ['#17105F', '#0E7490', '#D97706', '#059669', '#7C3AED', '#DC2626'] as const;

export function ExamDomainsScreen() {
  const router = useRouter();
  const { dark, colors } = useAppTheme();
  const { language } = useTranslation();

  const bootstrapDomains = useBootstrapStore((state) => state.data?.exam_domains);
  const bootstrapCategories = useBootstrapStore((state) => state.data?.exam_categories);
  const selectedDomainIds = useOnboardingStore((state) => state.selectedDomainIds);
  const selectedDomainSlugs = useOnboardingStore((state) => state.selectedDomainSlugs);
  const primaryDomainId = useOnboardingStore((state) => state.primaryDomainId);
  const toggleDomain = useOnboardingStore((state) => state.toggleDomain);
  const setDomains = useOnboardingStore((state) => state.setDomains);
  const markStepCompleted = useOnboardingStore((state) => state.markStepCompleted);

  const [domains, setDomainList] = useState<ExamDomainItem[]>(() =>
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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | undefined>(undefined);
  const submittingRef = useRef(false);

  const domainsRef = useRef<ExamDomainItem[]>(domains);
  domainsRef.current = domains;

  const loadDomains = useCallback(async () => {
    if (domainsRef.current.length === 0) {
      setLoading(true);
    }
    setError(null);
    try {
      const list = await onboardingApiService.fetchExamDomains();
      if (list.length > 0 || domainsRef.current.length === 0) {
        setDomainList(list);
      }
      const { selectedDomainIds: curIds, selectedDomainSlugs: curSlugs } = useOnboardingStore.getState();
      if (curIds.length === 0 && curSlugs.length === 0) {
        const firstLive = list.find((d) => d.launch_status === 'live');
        if (firstLive) {
          setDomains([{ id: firstLive.id, slug: firstLive.slug }], firstLive.id);
        }
      }
    } catch (err) {
      if (domainsRef.current.length === 0) {
        setError((err as ApiError).message || 'Unable to load exam domains.');
      }
    } finally {
      setLoading(false);
    }
  }, [setDomains]);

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
      setDomainList(mapped);
      setLoading(false);
      const { selectedDomainIds: curIds, selectedDomainSlugs: curSlugs } = useOnboardingStore.getState();
      if (curIds.length === 0 && curSlugs.length === 0) {
        const firstLive = mapped.find((d) => d.launch_status === 'live');
        if (firstLive) {
          setDomains([{ id: firstLive.id, slug: firstLive.slug }], firstLive.id);
        }
      }
    }
    loadDomains().catch(() => undefined);
  }, [bootstrapDomains, loadDomains, setDomains]);

  const selectedLiveDomains = useMemo(
    () =>
      domains.filter(
        (d) =>
          d.launch_status === 'live' &&
          (selectedDomainIds.includes(d.id) || selectedDomainSlugs.includes(d.slug)),
      ),
    [domains, selectedDomainIds, selectedDomainSlugs],
  );

  const handleToggle = (domain: ExamDomainItem) => {
    setValidationError(undefined);
    toggleDomain(domain.id, domain.slug);
  };

  const handleContinue = async () => {
    if (submittingRef.current || saving) return;

    if (selectedLiveDomains.length === 0) {
      setValidationError(
        language === 'ml'
          ? 'തുടരുന്നതിന് കുറഞ്ഞത് ഒരു പരീക്ഷാ മേഖലയെങ്കിലും തിരഞ്ഞെടുക്കുക.'
          : 'Please select at least one available exam domain to continue.',
      );
      return;
    }

    const domainIds = selectedLiveDomains.map((d) => d.id);
    const resolvedPrimary = domainIds.includes(primaryDomainId) ? primaryDomainId : domainIds[0];
    const primaryDomain = selectedLiveDomains.find((d) => d.id === resolvedPrimary) ?? selectedLiveDomains[0];
    const fallbackCategoryId = primaryDomain
      ? bootstrapCategories?.find((c) => c.domain_slug === primaryDomain.slug)?.id ??
        bootstrapCategories?.[0]?.id
      : bootstrapCategories?.[0]?.id;

    submittingRef.current = true;
    setSaving(true);
    setValidationError(undefined);
    try {
      await onboardingApiService.saveExamDomains({
        domainIds,
        primaryDomainId: resolvedPrimary,
        fallbackCategoryId,
      });
      setDomains(
        selectedLiveDomains.map((d) => ({ id: d.id, slug: d.slug })),
        resolvedPrimary,
      );
      markStepCompleted('domains');
      router.push('/onboarding/exams' as Href);
    } catch (err) {
      const apiErr = err as ApiError;
      setValidationError(
        apiErr.fieldErrors?.domain_ids?.[0] ??
          apiErr.message ??
          'Unable to save your exam domain selection. Please try again.',
      );
    } finally {
      setSaving(false);
      submittingRef.current = false;
    }
  };

  return (
    <OnboardingShell
      step={1}
      totalSteps={9}
      canGoBack={false}
      kicker={language === 'ml' ? 'ഘട്ടം 1 · വിഭാഗം' : 'Step 1 · Category'}
      title={language === 'ml' ? 'പരീക്ഷാ വിഭാഗം തിരഞ്ഞെടുക്കുക' : 'Choose your target exam'}
      subtitle={
        language === 'ml'
          ? 'ഒന്നോ അതിലധികമോ വിഭാഗങ്ങൾ തിരഞ്ഞെടുക്കാം.'
          : 'Pick one or more main categories (PSC, SSC, RRB, NEET).'
      }
      ctaLabel={
        saving
          ? language === 'ml'
            ? 'സേവ് ചെയ്യുന്നു...'
            : 'Saving...'
          : language === 'ml'
            ? 'തുടരുക →'
            : 'Continue →'
      }
      ctaDisabled={selectedLiveDomains.length === 0 || saving}
      onCtaPress={() => {
        handleContinue().catch(() => undefined);
      }}
    >
      {validationError ? (
        <View style={{ marginBottom: 12 }}>
          <FormErrorMessage message={validationError} />
        </View>
      ) : null}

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
        <>
          <View style={styles.grid}>
            {domains.map((domain, index) => {
              const isSelected =
                selectedDomainIds.includes(domain.id) || selectedDomainSlugs.includes(domain.slug);
              const isLive = domain.launch_status === 'live';
              const title = language === 'ml' ? domain.name_ml || domain.name_en : domain.name_en;
              const accent = isLive ? DOMAIN_ACCENTS[index % DOMAIN_ACCENTS.length] : '#94A3B8';

              return (
                <Pressable
                  key={domain.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: isSelected, disabled: !isLive }}
                  accessibilityLabel={title}
                  disabled={!isLive}
                  onPress={() => handleToggle(domain)}
                  style={({ pressed }) => [
                    styles.catCard,
                    {
                      backgroundColor: isSelected
                        ? dark
                          ? '#1B254B'
                          : '#EBF2FF'
                        : dark
                          ? colors.surface
                          : '#FFFFFF',
                      borderColor: isSelected
                        ? '#17105F'
                        : dark
                          ? colors.border
                          : '#E2E8F0',
                      borderWidth: isSelected ? 2 : 1,
                      opacity: !isLive ? 0.58 : pressed ? 0.9 : 1,
                    },
                  ]}
                >
                  <View style={styles.cardTop}>
                    <View style={[styles.catIcon, { backgroundColor: accent }]}>
                      <Text style={styles.catCode}>{domain.code}</Text>
                    </View>
                    {isSelected ? (
                      <View style={styles.checkCircle}>
                        <Check size={13} color="#FFFFFF" strokeWidth={3} />
                      </View>
                    ) : null}
                  </View>

                  <Text
                    style={[
                      styles.catTitle,
                      { color: dark ? colors.text : '#17105F' },
                    ]}
                    numberOfLines={2}
                  >
                    {title}
                  </Text>

                  <View style={styles.statusPill}>
                    <Text
                      style={[
                        styles.statusText,
                        { color: isLive ? '#109CB0' : colors.secondary },
                      ]}
                    >
                      {isLive
                        ? language === 'ml'
                          ? 'ലഭ്യമാണ്'
                          : 'Available Now'
                        : language === 'ml'
                          ? 'ഉടൻ വരുന്നു'
                          : 'Coming Soon'}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.noteRow}>
            <Target size={15} color="#109CB0" strokeWidth={2.2} />
            <Text style={[styles.noteText, { color: colors.secondary }]}>
              {language === 'ml'
                ? 'അടുത്ത ഘട്ടത്തിൽ ഉപ-പരീക്ഷകൾ തിരഞ്ഞെടുക്കാം.'
                : 'Next, you will pick specific sub-exams for your selected categories.'}
            </Text>
          </View>
        </>
      )}
    </OnboardingShell>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  catCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    minHeight: 152,
    borderRadius: 18,
    padding: 15,
    justifyContent: 'space-between',
    gap: 10,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  catIcon: {
    minWidth: 44,
    height: 44,
    borderRadius: 13,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catCode: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#17105F',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catTitle: {
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '800',
  },
  statusPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(16,156,176,0.1)',
    borderRadius: 99,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    paddingHorizontal: 2,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '500',
  },
});
