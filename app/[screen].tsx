import { useEffect, useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { screens } from '../src/data/screens';
import { useAppStore } from '../src/store/appStore';
import { colors, radius, spacing } from '../src/theme';
import { AppHeader, AppLogo, Card, PrimaryButton, SectionTitle } from '../src/components/AppPrimitives';
import { BottomNavigation } from '../src/components/BottomNavigation';

type Tone = 'primary' | 'saffron' | 'emerald';

function ActionCard({ title, subtitle, route, tone = 'primary' }: {
  title: string;
  subtitle: string;
  route: string;
  tone?: Tone;
}) {
  const router = useRouter();
  const border = tone === 'saffron' ? colors.saffron : tone === 'emerald' ? colors.emerald : colors.primary;
  return (
    <Pressable onPress={() => router.push(route as never)} style={{ flexBasis: '48%' }}>
      <Card style={{ borderLeftWidth: 4, borderLeftColor: border, minHeight: 86, padding: spacing.md }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{title}</Text>
        <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{subtitle}</Text>
      </Card>
    </Pressable>
  );
}

function StatCard({ label, value, tone = colors.primary }: { label: string; value: string; tone?: string }) {
  return (
    <Card style={{ flexBasis: '31%', alignItems: 'center', padding: spacing.sm }}>
      <Text style={{ color: tone, fontSize: 16, fontWeight: '900' }}>{value}</Text>
      <Text style={{ color: colors.secondary, fontSize: 9, marginTop: 3 }}>{label}</Text>
    </Card>
  );
}

function LanguageToggle() {
  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => setLanguage(language === 'ml' ? 'en' : 'ml')}
      style={{ flexDirection: 'row', backgroundColor: colors.slate100, borderRadius: radius.full, padding: 3, borderWidth: 1, borderColor: colors.border }}
    >
      {(['ml', 'en'] as const).map((item) => (
        <View key={item} style={{ paddingHorizontal: 8, paddingVertical: 5, borderRadius: radius.full, backgroundColor: language === item ? colors.primary : 'transparent' }}>
          <Text style={{ color: language === item ? '#FFFFFF' : colors.secondary, fontSize: 9, fontWeight: '800' }}>{item === 'ml' ? 'മലയാളം' : 'EN'}</Text>
        </View>
      ))}
    </Pressable>
  );
}

export default function ScreenPage() {
  const { screen } = useLocalSearchParams<{ screen: string }>();
  const id = screen ?? 'A1';
  const router = useRouter();
  const { width } = useWindowDimensions();
  const item = screens.find((entry) => entry.id === id) ?? screens[0];
  const hideNav = item.hideNav;

  const [query, setQuery] = useState('');
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [seconds, setSeconds] = useState(75 * 60);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [marked, setMarked] = useState<number[]>([]);
  const [submitVisible, setSubmitVisible] = useState(false);
  const [paletteVisible, setPaletteVisible] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(68);
  const [chatText, setChatText] = useState('');
  const [chatSent, setChatSent] = useState(false);
  const [notesText, setNotesText] = useState('42nd Amendment (1976) = Mini Constitution\n44th Amendment (1978) = Right to Property removed.');

  const language = useAppStore((state) => state.language);
  const setLanguage = useAppStore((state) => state.setLanguage);
  const dark = useAppStore((state) => state.dark);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  const completeOnboarding = useAppStore((state) => state.completeOnboarding);
  const resetDemo = useAppStore((state) => state.resetDemo);
  const bookmarks = useAppStore((state) => state.bookmarks);
  const toggleBookmark = useAppStore((state) => state.toggleBookmark);
  const downloads = useAppStore((state) => state.downloads);
  const toggleDownload = useAppStore((state) => state.toggleDownload);

  useEffect(() => {
    if (id !== 'G6') return;
    const timer = setInterval(() => {
      setSeconds((value) => (value > 0 ? value - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [id]);

  useEffect(() => {
    if (id !== 'E7') return;
    const timer = setInterval(() => {
      setDownloadProgress((value) => (value >= 100 ? 100 : value + 4));
    }, 1000);
    return () => clearInterval(timer);
  }, [id]);

  const mockQuestions = useMemo(() => [
    {
      question: 'ഇന്ത്യൻ ഭരണഘടനയുടെ ആത്മാവും ഹൃദയവും എന്ന് അംബേദ്കർ വിശേഷിപ്പിച്ച വകുപ്പ് ഏതാണ്?',
      options: ['Article 14', 'Article 32', 'Article 19', 'Article 21'],
      correct: 1,
      explanation: 'Article 32 constitutional remedies ആണ് ഭരണഘടനയുടെ ഉറപ്പ് നൽകുന്ന മധ്യഭാഗം.',
    },
    {
      question: 'വൈക്കം സത്യാഗ്രഹം നടന്ന വർഷം ഏത്?',
      options: ['1924', '1931', '1936', '1921'],
      correct: 0,
      explanation: 'വൈക്കം സത്യാഗ്രഹം 1924 മുതൽ 1925 വരെ പ്രവർത്തിച്ചു.',
    },
    {
      question: 'കേരളത്തിന്റെ പൈതൃക നദി എന്നറിയപ്പെടുന്നത് ഏതാണ്?',
      options: ['പമ്പ', 'ചാലക്കുടി', 'ഭാരതപ്പുഴ', 'പെരിയാർ'],
      correct: 3,
      explanation: 'പെരിയാർ കേരളത്തിന്റെ ഏറ്റവും നീളം കൂടിയ നദികളിൽ ഒന്നായാണ് അറിയപ്പെടുന്നത്.',
    },
  ], []);

  const backRoute = (item.section === 'A' || item.section === 'B') ? '/A1' : '/C1';
  const header = (
    <AppHeader
      title={item.title}
      subtitle={item.code}
      onBack={hideNav ? () => router.back() : undefined}
      right={<LanguageToggle />}
    />
  );

  const containerStyle = {
    flex: 1,
    backgroundColor: dark ? '#0B1120' : colors.canvas,
  };

  let content: React.ReactNode;

  if (id === 'A1') {
    content = (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'space-between', padding: 28, backgroundColor: '#EFF6FF' }}>
        <View style={{ width: '100%', alignItems: 'flex-end' }}>
          <Text style={{ color: colors.primary, backgroundColor: '#DBEAFE', paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.full, fontSize: 10, fontWeight: '800' }}>A.1 Splash • A.2 Init</Text>
        </View>
        <View style={{ alignItems: 'center' }}>
          <View style={{ width: 150, height: 150, borderRadius: 75, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#DBEAFE' }}>
            <AppLogo size={118} />
          </View>
          <Text style={{ fontSize: 30, fontWeight: '900', color: colors.primary, marginTop: 18 }}>AKHILAM <Text style={{ color: colors.saffron }}>PSC</Text></Text>
          <Text style={{ color: colors.secondary, fontSize: 11, letterSpacing: 3, marginTop: 4 }}>LEARNING APP</Text>
          <Text style={{ color: colors.secondary, fontSize: 12, textAlign: 'center', marginTop: 16, lineHeight: 20 }}>
            1,00,000+ PYQs • ഓഫ്‌ലൈൻ മോക്ക് ടെസ്റ്റുകൾ • AI മെന്റർ
          </Text>
        </View>
        <View style={{ width: '100%', gap: 10 }}>
          <View style={{ height: 8, backgroundColor: '#CBD5E1', borderRadius: radius.full, overflow: 'hidden' }}>
            <View style={{ width: '82%', height: '100%', backgroundColor: colors.primary }} />
          </View>
          <Text style={{ textAlign: 'center', color: colors.secondary, fontSize: 10 }}>Initializing local data & Malayalam fonts...</Text>
          <PrimaryButton label="ആരംഭിക്കുക • Start Onboarding" onPress={() => router.push('/A5')} />
        </View>
      </View>
    );
  } else if (id === 'A5') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
        {header}
        <Card>
          <SectionTitle>Primary study language</SectionTitle>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <PrimaryButton label="മലയാളം ✓" variant={language === 'ml' ? 'primary' : 'secondary'} onPress={() => setLanguage('ml')} style={{ flex: 1 }} />
            <PrimaryButton label="English" variant={language === 'en' ? 'primary' : 'secondary'} onPress={() => setLanguage('en')} style={{ flex: 1 }} />
          </View>
        </Card>
        <Card>
          <SectionTitle>Target exam level</SectionTitle>
          {['Degree Level', '10th Level', 'Plus Two Level'].map((label, index) => (
            <View key={label} style={{ marginTop: 8, padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: index === 0 ? colors.cobalt : colors.border, backgroundColor: index === 0 ? '#EFF6FF' : colors.surface, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: index === 0 ? '800' : '500' }}>{label}</Text>
              <Text style={{ color: colors.primary }}>{index === 0 ? '✓' : '+'}</Text>
            </View>
          ))}
        </Card>
        <Card>
          <SectionTitle>Daily study time</SectionTitle>
          <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
            {['30m', '1 Hr', '2 Hrs', '3+ Hrs'].map((time, index) => (
              <View key={time} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: radius.md, backgroundColor: index === 1 ? colors.saffron : colors.slate100 }}>
                <Text style={{ color: index === 1 ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '800' }}>{time}</Text>
              </View>
            ))}
          </View>
        </Card>
        <PrimaryButton label="Complete Setup & Continue" onPress={() => { completeOnboarding(); router.push('/B1'); }} />
      </ScrollView>
    );
  } else if (id === 'B1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 14 }}>
        {header}
        <View style={{ alignItems: 'center', marginTop: 8 }}>
          <AppLogo size={68} />
          <SectionTitle style={{ fontSize: 17, marginTop: 10 }}>സ്വാഗതം • Welcome</SectionTitle>
        </View>
        <Text style={{ color: colors.secondary, fontSize: 12 }}>മൊബൈൽ നമ്പർ (Mobile Number)</Text>
        <View style={{ borderWidth: 2, borderColor: colors.primary, borderRadius: radius.md, backgroundColor: colors.surface, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Text style={{ color: colors.primary, fontWeight: '800', fontSize: 12 }}>🇮🇳 +91</Text>
          <TextInput keyboardType="phone-pad" defaultValue="98470 54321" style={{ flex: 1, color: colors.text, fontSize: 14 }} />
          <Text style={{ color: colors.emerald, fontSize: 11 }}>✓ Valid</Text>
        </View>
        <PrimaryButton label="Send 6-Digit OTP" onPress={() => router.push('/B3')} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={{ height: 1, backgroundColor: colors.border, flex: 1 }} />
          <Text style={{ color: colors.secondary, fontSize: 10 }}>OR</Text>
          <View style={{ height: 1, backgroundColor: colors.border, flex: 1 }} />
        </View>
        <PrimaryButton label="Continue with Google" variant="secondary" onPress={() => router.push('/B10')} />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton label="Forgot Password" variant="secondary" onPress={() => router.push('/B7')} style={{ flex: 1 }} />
          <PrimaryButton label="Guest Access" onPress={() => { useAppStore.getState().setGuest(true); router.push('/C1'); }} style={{ flex: 1 }} />
        </View>
        <Pressable onPress={() => router.push('/B5')}><Text style={{ color: colors.cobalt, textAlign: 'center', fontWeight: '700', fontSize: 12 }}>New Student? Create Account →</Text></Pressable>
      </ScrollView>
    );
  } else if (id === 'B3') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 16 }}>
        {header}
        <Card style={{ backgroundColor: '#EFF6FF' }}>
          <Text style={{ color: colors.text, fontSize: 12 }}>OTP sent to <Text style={{ fontWeight: '800' }}>+91 98470 54321</Text></Text>
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {['4', '8', '2', '9', '1', '6'].map((digit) => (
            <View key={digit} style={{ flex: 1, height: 52, borderRadius: radius.md, borderWidth: 2, borderColor: colors.primary, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
              <Text style={{ fontSize: 18, fontWeight: '900' }}>{digit}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: colors.emerald, fontWeight: '700', fontSize: 12 }}>✓ Demo OTP verified</Text>
        <Card>
          <Text style={{ color: colors.secondary, fontSize: 11 }}>Didn't receive SMS? Resend via SMS or WhatsApp</Text>
          <Pressable><Text style={{ color: colors.saffron, fontWeight: '800', fontSize: 12, marginTop: 8 }}>Resend OTP</Text></Pressable>
        </Card>
        <PrimaryButton label="Verify & Continue" onPress={() => router.push('/B7')} />
      </ScrollView>
    );
  } else if (id === 'B5') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
        {header}
        <Card style={{ gap: 12 }}>
          {['Student Full Name', 'Home District', 'Highest Qualification', 'Date of Birth'].map((label, index) => (
            <View key={label}>
              <Text style={{ color: colors.secondary, fontSize: 11, marginBottom: 6 }}>{label}</Text>
              <TextInput defaultValue={['Akhil Krishnan', 'Kozhikode', 'B.Sc. Mathematics', '14 / 05 / 1999'][index]} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, color: colors.text, fontSize: 12 }} />
            </View>
          ))}
        </Card>
        <PrimaryButton label="Save Profile & Continue" onPress={() => router.push('/B7')} />
      </ScrollView>
    );
  } else if (id === 'B7') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: 12 }}>
        {header}
        <Card style={{ alignItems: 'center', backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.emerald, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '900' }}>✓</Text>
          </View>
          <SectionTitle style={{ marginTop: 10 }}>Authentication Success!</SectionTitle>
          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 5 }}>ലോഗിൻ വിജയകരം • Demo account ready</Text>
          <PrimaryButton label="Enter Home Dashboard" onPress={() => router.push('/C1')} style={{ width: '100%', marginTop: 12 }} />
        </Card>
        <Card>
          <SectionTitle>Forgot Password / Account Recovery</SectionTitle>
          <TextInput placeholder="Email or +91 mobile" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, marginTop: 10 }} />
        </Card>
      </ScrollView>
    );
  } else if (id === 'B10') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.xl, gap: 12 }}>
        {header}
        <View style={{ alignItems: 'center' }}>
          <Text style={{ fontSize: 16, fontWeight: '900', color: colors.text }}>Choose a Google Account</Text>
          <Text style={{ fontSize: 11, color: colors.secondary, marginTop: 4 }}>to continue to AKHILAM PSC</Text>
        </View>
        {['Akhil Krishnan', 'Akhil K • Study Account'].map((name, index) => (
          <Pressable key={name} onPress={() => router.push('/B7')}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: index === 0 ? colors.primary : colors.saffron, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#FFFFFF', fontWeight: '900' }}>AK</Text>
              </View>
              <View>
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: 12 }}>{name}</Text>
                <Text style={{ color: colors.secondary, fontSize: 10 }}>{index === 0 ? 'akhil.psc@gmail.com' : 'akhil.kerala2026@gmail.com'}</Text>
              </View>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'C1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <AppLogo size={34} />
            <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 14 }}>AKHILAM <Text style={{ color: colors.saffron }}>PSC</Text></Text>
          </View>
          <LanguageToggle />
        </View>
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 14, fontWeight: '900' }}>നമസ്കാരം, അഖിൽ! 👋</Text>
          <Text style={{ color: '#BFDBFE', fontSize: 10, marginTop: 3 }}>Degree Prelims & LDC 2026</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <StatCard label="Daily Goal" value="28/45m" />
            <StatCard label="PYQs Solved" value="2,450" />
            <StatCard label="State Rank" value="#124" />
          </View>
        </Card>
        <Pressable onPress={() => router.push('/C11')} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, backgroundColor: colors.surface, padding: 13, flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ color: colors.secondary, fontSize: 11 }}>🔍 Search PYQs, syllabus, alerts...</Text>
          <Text style={{ color: colors.cobalt, fontWeight: '800', fontSize: 11 }}>Search</Text>
        </Pressable>
        <Card style={{ backgroundColor: colors.saffron, borderWidth: 0, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '900' }}>⚡ LIVE DAILY QUIZ</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800', marginTop: 3 }}>ഇന്നത്തെ ക്വിസ് ചലഞ്ച്</Text>
          </View>
          <Pressable onPress={() => router.push('/G6')} style={{ backgroundColor: colors.primary, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 10 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '900' }}>Start →</Text>
          </Pressable>
        </Card>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <SectionTitle>Continue Learning</SectionTitle>
            <Pressable onPress={() => router.push('/H1')}><Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>Today's plan →</Text></Pressable>
          </View>
          <View style={{ marginTop: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 12 }}>Kerala Renaissance</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>42% mastered • 34/120 questions</Text>
            </View>
            <Pressable onPress={() => router.push('/F5')} style={{ backgroundColor: colors.saffron, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 9 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Resume</Text>
            </Pressable>
          </View>
        </Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <ActionCard title="PYQ Papers" subtitle="100k+ PYQs" route="/E1" />
          <ActionCard title="Mock Tests" subtitle="OMR Simulator" route="/G1" tone="saffron" />
          <ActionCard title="Question Bank" subtitle="Topic-wise" route="/F1" />
          <ActionCard title="Study Notes" subtitle="PDF & Audio" route="/J1" tone="emerald" />
        </View>
      </ScrollView>
    );
  } else if (id === 'C6') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {['LDC 2026 • Cat. 542/2026', 'Secretariat Assistant • Cat. 518/2026', 'SI Police • Cat. 601/2026'].map((title, index) => (
          <Card key={title} style={{ borderLeftWidth: 4, borderLeftColor: index === 0 ? colors.saffron : colors.primary }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '900' }}>OFFICIAL PSC ALERT</Text>
              <Text style={{ color: colors.emerald, fontSize: 9, fontWeight: '800' }}>✓ Eligible</Text>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 7 }}>{title}</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{index === 0 ? 'Last date in 2 days' : 'Applications opening soon'}</Text>
          </Card>
        ))}
      </ScrollView>
    );
  } else if (id === 'C11') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <View style={{ borderWidth: 2, borderColor: colors.cobalt, borderRadius: radius.md, backgroundColor: colors.surface, padding: 10 }}>
          <TextInput value={query} onChangeText={setQuery} placeholder="Search PYQs, syllabus, notifications..." style={{ color: colors.text, fontSize: 12 }} />
        </View>
        {[
          ['QUESTION', 'മൗലികാവകാശങ്ങൾ', 'Fundamental Rights • Constitution'],
          ['STUDY NOTE', 'Kerala Renaissance', 'SCERT capsule and revision table'],
          ['PYQ PAPER', 'LDC 2024', '100 questions • official final key'],
        ].filter((entry) => !query || entry.join(' ').toLowerCase().includes(query.toLowerCase())).map(([kind, title, subtitle]) => (
          <Pressable key={title} onPress={() => router.push('/F5')}>
            <Card>
              <Text style={{ color: kind === 'QUESTION' ? colors.cobalt : colors.saffron, fontSize: 9, fontWeight: '900' }}>{kind}</Text>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 5 }}>{title}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>{subtitle}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'D1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          ['Degree Level', 'Secretariat Assistant, SI, University Assistant', colors.primary],
          ['10th Level', 'LDC, LGS, Village Field Assistant', colors.saffron],
          ['Plus Two Level', 'Civil Excise, Beat Forest Officer, Fireman', colors.emerald],
          ['Technical & Teaching', 'HSA, Staff Nurse, Overseer', colors.secondary],
        ].map(([title, subtitle, color]) => (
          <Pressable key={String(title)} onPress={() => router.push('/D7')}>
            <Card style={{ borderLeftWidth: 4, borderLeftColor: String(color) }}>
              <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{String(title)}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{String(subtitle)}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'D7') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900' }}>Secretariat Assistant / Degree Prelims</Text>
          <Text style={{ color: '#BFDBFE', fontSize: 10, marginTop: 5 }}>100 Marks • 75 Mins • 64% ready</Text>
          <View style={{ height: 8, borderRadius: radius.full, backgroundColor: 'rgba(255,255,255,.25)', marginTop: 10 }}>
            <View style={{ width: '64%', height: '100%', borderRadius: radius.full, backgroundColor: '#34D399' }} />
          </View>
        </Card>
        {[
          ['Kerala History & Renaissance', '78%', '/F5'],
          ['Constitution', '61%', '/F5'],
          ['General Science', '54%', '/F5'],
        ].map(([title, progress, route]) => (
          <Pressable key={title} onPress={() => router.push(route as never)}>
            <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{title}</Text>
              <Text style={{ color: colors.emerald, fontSize: 11, fontWeight: '900' }}>{progress}</Text>
            </Card>
          </Pressable>
        ))}
        <Card>
          <Text style={{ color: colors.saffron, fontSize: 12, fontWeight: '900' }}>90-Day Preparation Roadmap</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 6 }}>SCERT Basics ✓ → 10-Year PYQs Active → 20 Full Mocks</Text>
        </Card>
      </ScrollView>
    );
  } else if (id === 'E1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <TextInput placeholder="Filter by year, post or subject" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12, backgroundColor: colors.surface, fontSize: 12 }} />
        {['LDC 2024 • 100 Questions', 'Secretariat Assistant 2023 • 100 Questions', 'Police Constable 2022 • 100 Questions'].map((paper, index) => (
          <Card key={paper}>
            <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800' }}>{paper}</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>Official final key • Offline ready</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
              <Pressable onPress={() => router.push('/E10')} style={{ flex: 1, backgroundColor: colors.saffron, borderRadius: radius.md, alignItems: 'center', paddingVertical: 10 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Practice</Text>
              </Pressable>
              <Pressable onPress={() => router.push('/E5')} style={{ flex: 1, borderWidth: 1, borderColor: colors.primary, borderRadius: radius.md, alignItems: 'center', paddingVertical: 10 }}>
                <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>PDF View</Text>
              </Pressable>
            </View>
          </Card>
        ))}
      </ScrollView>
    );
  } else if (id === 'E5') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, flexGrow: 1, gap: 10 }}>
        {header}
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>LDC 2024 Question Paper</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>16 pages • 4.8 MB</Text>
          </View>
          <Pressable onPress={() => toggleDownload('ldc-2024')} style={{ backgroundColor: downloads.includes('ldc-2024') ? colors.emerald : colors.primary, borderRadius: radius.md, padding: 10 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>{downloads.includes('ldc-2024') ? 'Saved ✓' : 'Save Offline'}</Text>
          </Pressable>
        </Card>
        <Card style={{ flex: 1, minHeight: 390, borderColor: colors.slate300 }}>
          <Text style={{ color: colors.secondary, borderBottomWidth: 1, borderBottomColor: colors.border, paddingBottom: 8, fontSize: 10 }}>KERALA PSC • 042/2024 • Page 1 of 16</Text>
          <Text style={{ color: colors.text, lineHeight: 22, fontSize: 12, marginTop: 14 }}>
            1. കേരള നവോത്ഥാനത്തിന്റെ പിതാവ് ആരാണ്?{'\n'}A. ചട്ടമ്പിസ്വാമികൾ{'\n'}B. ശ്രീനാരായണ ഗുരു ✓{'\n'}C. അയ്യങ്കാളി{'\n'}D. വാഗ്ഭടാനന്ദൻ
          </Text>
          <Text style={{ color: colors.text, lineHeight: 22, fontSize: 12, marginTop: 18 }}>
            2. വൈക്കം സത്യാഗ്രഹം നടന്ന വർഷം?{'\n'}A. 1924 ✓{'\n'}B. 1931{'\n'}C. 1936{'\n'}D. 1921
          </Text>
        </Card>
      </ScrollView>
    );
  } else if (id === 'E7') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ backgroundColor: '#EFF6FF' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.primary, fontSize: 12, fontWeight: '800' }}>Downloading SI Prelims 2023</Text>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '900' }}>{downloadProgress}%</Text>
          </View>
          <View style={{ height: 8, backgroundColor: colors.surface, borderRadius: radius.full, marginTop: 10, overflow: 'hidden' }}>
            <View style={{ width: `${downloadProgress}%`, height: '100%', backgroundColor: colors.cobalt }} />
          </View>
        </Card>
        <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800', marginTop: 4 }}>Downloaded Offline</Text>
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>LDC 2024 — Various Depts</Text>
            <Text style={{ color: colors.emerald, fontSize: 10, marginTop: 3 }}>✓ Ready Offline • 4.8 MB</Text>
          </View>
          <Pressable onPress={() => router.push('/E5')} style={{ backgroundColor: colors.primary, borderRadius: radius.md, padding: 10 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Open PDF</Text>
          </Pressable>
        </Card>
      </ScrollView>
    );
  } else if (id === 'E10') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>PYQ #14 • LDC 2024</Text>
            <Pressable onPress={() => toggleBookmark('pyq-14')}>
              <Text style={{ color: bookmarks.includes('pyq-14') ? colors.amber : colors.secondary, fontSize: 10, fontWeight: '800' }}>{bookmarks.includes('pyq-14') ? '★ Saved' : '☆ Bookmark'}</Text>
            </Pressable>
          </View>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 8 }}>അരുവിപ്പുറം പ്രതിഷ്ഠ നടന്ന വർഷം ഏത്?</Text>
          {['1888', '1891', '1924', '1936'].map((option, index) => (
            <Pressable key={option} onPress={() => setSelectedAnswer(index)} style={{ marginTop: 8, borderRadius: radius.md, borderWidth: 1, borderColor: selectedAnswer === index ? colors.emerald : colors.border, backgroundColor: selectedAnswer === index ? '#ECFDF5' : colors.surface, padding: 10 }}>
              <Text style={{ color: colors.text, fontSize: 11 }}>{String.fromCharCode(65 + index)}. {option}</Text>
            </Pressable>
          ))}
          {selectedAnswer !== null ? (
            <Card style={{ marginTop: 10, backgroundColor: '#EFF6FF', borderColor: '#BFDBFE', padding: spacing.md }}>
              <Text style={{ color: colors.primary, fontSize: 11, fontWeight: '800' }}>Explanation</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>1888-ൽ അരുവിപ്പുറത്ത് ശ്രീനാരായണ ഗുരു ശിവപ്രതിഷ്ഠ നടത്തിയതാണ്.</Text>
            </Card>
          ) : null}
        </Card>
      </ScrollView>
    );
  } else if (id === 'F1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <ActionCard title="Kerala History" subtitle="14 topics • 2,420 questions" route="/F5" />
          <ActionCard title="Constitution" subtitle="11 topics • 1,890 questions" route="/F5" tone="saffron" />
          <ActionCard title="Maths & Reasoning" subtitle="16 topics • 3,100 questions" route="/F5" tone="emerald" />
          <ActionCard title="Difficult Questions" subtitle="68 hard questions" route="/F16" tone="saffron" />
        </View>
        <Card>
          <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>CHAPTER DETAILS</Text>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', marginTop: 6 }}>Kerala Renaissance & Social Reformers</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>120 MCQs • 15-min note • 12-min audio</Text>
          <PrimaryButton label="Open Topic Learning" onPress={() => router.push('/F5')} style={{ marginTop: 12 }} />
        </Card>
      </ScrollView>
    );
  } else if (id === 'F5') {
    const current = mockQuestions[questionIndex % mockQuestions.length];
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>Kerala Renaissance • Q {questionIndex + 1}/120</Text>
            <Pressable onPress={() => toggleBookmark(`q-${questionIndex}`)}><Text style={{ color: colors.amber, fontSize: 10, fontWeight: '800' }}>{bookmarks.includes(`q-${questionIndex}`) ? '★ Saved' : '☆ Save'}</Text></Pressable>
          </View>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>{current.question}</Text>
          {current.options.map((option, index) => (
            <Pressable key={option} onPress={() => setSelectedAnswer(index)} style={{ marginTop: 8, borderWidth: 2, borderColor: selectedAnswer === index ? (index === current.correct ? colors.emerald : colors.crimson) : colors.border, borderRadius: radius.md, backgroundColor: selectedAnswer === index ? (index === current.correct ? '#ECFDF5' : '#FEF2F2') : colors.surface, padding: 12 }}>
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>{String.fromCharCode(65 + index)}. {option}</Text>
            </Pressable>
          ))}
          {selectedAnswer !== null ? (
            <Text style={{ color: colors.secondary, backgroundColor: '#EFF6FF', borderRadius: radius.md, padding: 10, fontSize: 10, lineHeight: 17, marginTop: 10 }}>{current.explanation}</Text>
          ) : null}
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton label="Previous" variant="secondary" onPress={() => { setQuestionIndex((value) => Math.max(0, value - 1)); setSelectedAnswer(null); }} style={{ flex: 1 }} />
          <PrimaryButton label="Next" onPress={() => { setQuestionIndex((value) => value + 1); setSelectedAnswer(null); }} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    );
  } else if (id === 'F16') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {['Topic Summary: Sree Narayana Guru', 'Revision: Vaikom Satyagraha', 'Difficult Qs: Constitutional Articles'].map((title, index) => (
          <Pressable key={title} onPress={() => router.push('/F5')}>
            <Card>
              <Text style={{ color: index === 2 ? colors.crimson : colors.text, fontSize: 12, fontWeight: '800' }}>{title}</Text>
              <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>{index === 2 ? '68 difficult questions' : 'Review and practice now'}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'G1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ borderLeftWidth: 4, borderLeftColor: colors.primary }}>
          <Text style={{ color: colors.saffron, fontSize: 9, fontWeight: '900' }}>LIVE ALL-KERALA MOCK</Text>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '900', marginTop: 6 }}>Degree Prelims Full-Length Mock #05</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5 }}>100 Qs • 75 Mins • +1.00 / -0.33</Text>
        </Card>
        <Card>
          <SectionTitle>Official OMR Instructions</SectionTitle>
          {['Correct answer: +1.00 mark', 'Wrong answer: -0.33 mark', 'Marked-for-review may still be evaluated'].map((rule) => (
            <Text key={rule} style={{ color: colors.secondary, fontSize: 11, marginTop: 8 }}>• {rule}</Text>
          ))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton label="Mock History" variant="secondary" onPress={() => router.push('/G23')} style={{ flex: 1 }} />
          <PrimaryButton label="Start Full Exam" onPress={() => router.push('/G6')} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    );
  } else if (id === 'G6') {
    const current = mockQuestions[questionIndex % mockQuestions.length];
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    content = (
      <View style={{ flex: 1, padding: spacing.md }}>
        {header}
        <Card style={{ backgroundColor: '#FFF7ED', borderColor: '#FED7AA', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, padding: spacing.md }}>
          <Text style={{ color: colors.saffron, fontWeight: '900', fontSize: 12 }}>⏱ {String(minutes).padStart(2, '0')}:{String(secs).padStart(2, '0')}</Text>
          <Pressable onPress={() => setSubmitVisible(true)} style={{ backgroundColor: colors.emerald, borderRadius: radius.md, paddingHorizontal: 12, paddingVertical: 9 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '800' }}>Submit</Text>
          </Pressable>
        </Card>
        <Card>
          <Text style={{ color: colors.secondary, fontSize: 9 }}>Question {questionIndex + 1} of 100 • +1.00 / -0.33</Text>
          <Text style={{ color: colors.text, fontSize: 13, fontWeight: '800', lineHeight: 20, marginTop: 8 }}>{current.question}</Text>
          {current.options.map((option, index) => (
            <Pressable key={option} onPress={() => setAnswers((value) => ({ ...value, [questionIndex]: index }))} style={{ marginTop: 8, borderWidth: 2, borderColor: answers[questionIndex] === index ? colors.cobalt : colors.border, borderRadius: radius.md, backgroundColor: answers[questionIndex] === index ? '#EFF6FF' : colors.surface, padding: 12, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>{String.fromCharCode(65 + index)}. {option}</Text>
              {answers[questionIndex] === index ? <Text style={{ color: colors.cobalt, fontWeight: '900' }}>✓</Text> : null}
            </Pressable>
          ))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 6, marginTop: 10 }}>
          <Pressable onPress={() => setMarked((value) => value.includes(questionIndex) ? value : [...value, questionIndex])} style={{ flex: 1, backgroundColor: '#EEF2FF', borderRadius: radius.md, alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ color: colors.primary, fontSize: 10, fontWeight: '800' }}>Mark Review</Text>
          </Pressable>
          <Pressable onPress={() => setQuestionIndex((value) => Math.max(0, value - 1))} style={{ flex: 1, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ color: colors.text, fontSize: 10, fontWeight: '800' }}>Previous</Text>
          </Pressable>
          <Pressable onPress={() => setPaletteVisible(true)} style={{ flex: 1, backgroundColor: colors.primary, borderRadius: radius.md, alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Grid</Text>
          </Pressable>
          <Pressable onPress={() => setQuestionIndex((value) => value + 1)} style={{ flex: 1, backgroundColor: colors.cobalt, borderRadius: radius.md, alignItems: 'center', paddingVertical: 12 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Next</Text>
          </Pressable>
        </View>
        <Modal transparent visible={paletteVisible} animationType="fade" onRequestClose={() => setPaletteVisible(false)}>
          <Pressable onPress={() => setPaletteVisible(false)} style={{ flex: 1, backgroundColor: 'rgba(15,23,42,.55)', justifyContent: 'flex-end' }}>
            <Pressable style={{ backgroundColor: colors.surface, borderTopLeftRadius: radius.xl, borderTopRightRadius: radius.xl, padding: spacing.lg }}>
              <SectionTitle>Question Palette</SectionTitle>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                {Array.from({ length: 20 }).map((_, index) => (
                  <Pressable key={index} onPress={() => { setQuestionIndex(index); setPaletteVisible(false); }} style={{ width: 44, height: 44, borderRadius: 10, backgroundColor: answers[index] !== undefined ? colors.emerald : marked.includes(index) ? colors.primary : colors.slate100, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: answers[index] !== undefined || marked.includes(index) ? '#FFFFFF' : colors.text, fontWeight: '800', fontSize: 11 }}>{index + 1}</Text>
                  </Pressable>
                ))}
              </View>
            </Pressable>
          </Pressable>
        </Modal>
        <Modal transparent visible={submitVisible} animationType="fade" onRequestClose={() => setSubmitVisible(false)}>
          <Pressable onPress={() => setSubmitVisible(false)} style={{ flex: 1, backgroundColor: 'rgba(15,23,42,.55)', justifyContent: 'center', padding: spacing.lg }}>
            <Pressable style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg }}>
              <SectionTitle>Submit Test Confirmation</SectionTitle>
              <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 8 }}>Answered: {Object.keys(answers).length} • Marked: {marked.length} • Unanswered: {100 - Object.keys(answers).length}</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                <PrimaryButton label="Resume" variant="secondary" onPress={() => setSubmitVisible(false)} style={{ flex: 1 }} />
                <PrimaryButton label="Confirm Submit" onPress={() => { setSubmitVisible(false); setSeconds(0); router.push('/G14'); }} style={{ flex: 1 }} />
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    );
  } else if (id === 'G14') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0, alignItems: 'center' }}>
          <Text style={{ color: '#BFDBFE', fontSize: 9, fontWeight: '900' }}>NET SCORE</Text>
          <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: '900', marginTop: 4 }}>71.34 / 100</Text>
          <Text style={{ color: '#FCD34D', fontSize: 11, fontWeight: '800', marginTop: 6 }}>Rank #312 / 14,890 • 97.9 percentile</Text>
        </Card>
        <Card>
          <SectionTitle>Subject Performance</SectionTitle>
          {[['Kerala History', '90%', colors.emerald], ['Constitution', '74%', colors.primary], ['Arithmetic', '45%', colors.saffron]].map(([subject, score, color]) => (
            <View key={String(subject)} style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 }}>
              <Text style={{ color: colors.text, fontSize: 11 }}>{String(subject)}</Text>
              <Text style={{ color: String(color), fontSize: 11, fontWeight: '900' }}>{String(score)}</Text>
            </View>
          ))}
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <PrimaryButton label="Review Answers" onPress={() => router.push('/F5')} style={{ flex: 1 }} />
          <PrimaryButton label="Retake" variant="secondary" onPress={() => router.push('/G6')} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    );
  } else if (id === 'G23') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          ['Degree Prelims Mock #05', '71.34', 'Today'],
          ['LDC Full Mock #12', '68.00', 'Yesterday'],
          ['Constitution Mini Mock', '82.50', '4 days ago'],
        ].map(([title, score, date]) => (
          <Pressable key={title} onPress={() => router.push('/G14')}>
            <Card style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View>
                <Text style={{ color: colors.text, fontSize: 12, fontWeight: '800' }}>{title}</Text>
                <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>{date}</Text>
              </View>
              <Text style={{ color: colors.primary, fontSize: 16, fontWeight: '900' }}>{score}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'H1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <View style={{ flexDirection: 'row', gap: 5 }}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => (
            <View key={`${day}-${index}`} style={{ flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: radius.md, backgroundColor: index === 2 ? colors.primary : colors.surface, borderWidth: 1, borderColor: colors.border }}>
              <Text style={{ color: index === 2 ? '#FFFFFF' : colors.secondary, fontSize: 9 }}>{day}</Text>
              <Text style={{ color: index === 2 ? '#FFFFFF' : colors.text, fontSize: 11, fontWeight: '800', marginTop: 3 }}>{6 + index}</Text>
            </View>
          ))}
        </View>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <SectionTitle>Today's Study Plan</SectionTitle>
            <Pressable onPress={() => router.push('/H5')}><Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '800' }}>+ Create</Text></Pressable>
          </View>
          <View style={{ backgroundColor: '#ECFDF5', borderRadius: radius.md, padding: 10, marginTop: 10 }}>
            <Text style={{ color: '#065F46', fontSize: 11, fontWeight: '700' }}>✓ Morning: Current Affairs • 15m</Text>
          </View>
          <Pressable onPress={() => router.push('/H5')} style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10, marginTop: 8 }}>
            <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>▶ Evening: Kerala Renaissance • 25 PYQs</Text>
          </Pressable>
        </Card>
        <Card>
          <SectionTitle>14-Day Streak History</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 10 }}>
            {Array.from({ length: 14 }).map((_, index) => <View key={index} style={{ width: 28, height: 12, borderRadius: radius.sm, backgroundColor: colors.emerald }} />)}
          </View>
        </Card>
      </ScrollView>
    );
  } else if (id === 'H5') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ alignItems: 'center', padding: 22 }}>
          <Text style={{ color: colors.primary, backgroundColor: '#DBEAFE', borderRadius: radius.full, paddingHorizontal: 10, paddingVertical: 5, fontSize: 9, fontWeight: '900' }}>ACTIVE FOCUS SESSION</Text>
          <Text style={{ color: colors.primary, fontSize: 34, fontWeight: '900', marginTop: 12 }}>24:18</Text>
          <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 5 }}>Kerala Renaissance</Text>
        </Card>
        <Card style={{ backgroundColor: '#FFF7ED', borderColor: '#FED7AA' }}>
          <Text style={{ color: colors.saffron, fontSize: 12, fontWeight: '900' }}>Missed yesterday? Recovery Pack</Text>
          <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 6 }}>Complete a 10-question catch-up to protect your streak.</Text>
          <PrimaryButton label="Start 10-Min Catch-Up" onPress={() => router.push('/F5')} style={{ marginTop: 12 }} />
        </Card>
      </ScrollView>
    );
  } else if (id === 'I1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ backgroundColor: colors.primary, borderWidth: 0 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 13, fontWeight: '900' }}>✨ AKHILAM AI PSC Mentor</Text>
          <Text style={{ color: '#BFDBFE', fontSize: 10, marginTop: 5 }}>Grounded in SCERT/NCERT notes & PYQs</Text>
        </Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <ActionCard title="Ask Doubt" subtitle="Malayalam / English" route="/I2" />
          <ActionCard title="AI Notes & MCQs" subtitle="Explanation and practice" route="/I5" tone="saffron" />
          <ActionCard title="Generate Study Plan" subtitle="Based on exam goal" route="/H1" tone="emerald" />
          <ActionCard title="AI States Preview" subtitle="Loading and fallback" route="/I5" />
        </View>
      </ScrollView>
    );
  } else if (id === 'I2') {
    content = (
      <View style={{ flex: 1, padding: spacing.md }}>
        {header}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: 10, paddingBottom: 10 }}>
          <Card style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: colors.primary, borderWidth: 0 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 11, lineHeight: 18 }}>വൈക്കം സത്യാഗ്രഹത്തിന്റെ പ്രധാന നേതാക്കൾ ആരെല്ലാം?</Text>
          </Card>
          <Card style={{ maxWidth: '88%', backgroundColor: '#EFF6FF', borderColor: '#BFDBFE' }}>
            <Text style={{ color: colors.cobalt, fontSize: 9, fontWeight: '900' }}>✨ AI • SCERT Class 10 History</Text>
            <Text style={{ color: colors.text, fontSize: 11, lineHeight: 18, marginTop: 6 }}>ടി.കെ. മാധവൻ, കെ. കേളപ്പൻ, കെ.പി. കേശവമേനോൻ, മന്നത്ത് പത്മനാഭൻ എന്നിവരാണ് പ്രധാന നേതാക്കൾ.</Text>
          </Card>
          {chatSent ? (
            <Card style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: colors.primary, borderWidth: 0 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 11 }}>{chatText}</Text>
            </Card>
          ) : null}
        </ScrollView>
        <View style={{ flexDirection: 'row', gap: 8, borderWidth: 2, borderColor: colors.cobalt, borderRadius: radius.md, backgroundColor: colors.surface, padding: 8 }}>
          <TextInput value={chatText} onChangeText={setChatText} placeholder="Malayalam or English question" style={{ flex: 1, color: colors.text, fontSize: 11 }} />
          <Pressable onPress={() => { if (chatText.trim()) setChatSent(true); }} style={{ backgroundColor: colors.primary, borderRadius: radius.md, justifyContent: 'center', paddingHorizontal: 12 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>Send</Text>
          </Pressable>
        </View>
      </View>
    );
  } else if (id === 'I5') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          ['AI Answer & Distractor Breakdown', 'Why the correct option is right and others are wrong.', colors.primary],
          ['Generated Practice MCQ', 'A follow-up question to test immediate recall.', colors.saffron],
          ['Revision Flash Notes', '5 bullet-point summary extracted from Part III.', colors.emerald],
          ['Offline Fallback', 'Searching verified PSC notes... fallback to SME explanation.', colors.crimson],
        ].map(([title, subtitle, color]) => (
          <Card key={String(title)}>
            <Text style={{ color: String(color), fontSize: 12, fontWeight: '900' }}>{String(title)}</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 5, lineHeight: 16 }}>{String(subtitle)}</Text>
          </Card>
        ))}
      </ScrollView>
    );
  } else if (id === 'J1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card>
          <Text style={{ color: colors.emerald, fontSize: 9, fontWeight: '900' }}>✓ Verified SCERT v2.4</Text>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900', marginTop: 7 }}>ഭാഗം III: മൗലികാവകാശങ്ങൾ</Text>
          <Text style={{ color: colors.secondary, backgroundColor: '#FFFBEB', borderLeftWidth: 4, borderLeftColor: colors.saffron, padding: 10, fontSize: 10, lineHeight: 17, marginTop: 10 }}>Articles 12 to 35 include Fundamental Rights in the Constitution of India.</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 12 }}>
            <PrimaryButton label="Open PDF" onPress={() => router.push('/E5')} style={{ flex: 1 }} />
            <PrimaryButton label="🎧 Audio" variant="secondary" onPress={() => router.push('/J1')} style={{ flex: 1 }} />
          </View>
        </Card>
      </ScrollView>
    );
  } else if (id === 'J7') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ borderWidth: 2, borderColor: colors.cobalt }}>
          <SectionTitle>Create / Edit Personal Note</SectionTitle>
          <TextInput defaultValue="Important Constitutional Amendments Trick" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10, color: colors.text, fontSize: 11, marginTop: 10 }} />
          <TextInput value={notesText} onChangeText={setNotesText} multiline numberOfLines={4} textAlignVertical="top" style={{ borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 10, color: colors.text, fontSize: 11, marginTop: 8, minHeight: 90 }} />
          <PrimaryButton label="Save Personal Note" onPress={() => toggleBookmark('personal-note')} style={{ marginTop: 10 }} />
        </Card>
      </ScrollView>
    );
  } else if (id === 'K1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <SectionTitle>Overall Readiness</SectionTitle>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 4 }}>2,450 PYQs • 14 mocks • +8.4% this week</Text>
          </View>
          <View style={{ width: 64, height: 64, borderRadius: 32, borderWidth: 5, borderColor: colors.emerald, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: colors.emerald, fontWeight: '900', fontSize: 16 }}>68%</Text>
          </View>
        </Card>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: colors.cobalt, fontSize: 11, fontWeight: '900' }}>Mock Trend</Text>
            <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>54 → 62 → 68 → 71.3</Text>
          </Card>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: colors.saffron, fontSize: 11, fontWeight: '900' }}>Study Time</Text>
            <Text style={{ color: colors.text, fontSize: 11, marginTop: 6 }}>42h 18m this month</Text>
          </Card>
        </View>
        <Card>
          <SectionTitle>Recent Achievements</SectionTitle>
          {['14-Day Streak', '1,000 PYQ Milestone', 'Top 5% Constitution'].map((badge) => (
            <View key={badge} style={{ marginTop: 8, backgroundColor: '#FFFBEB', borderRadius: radius.md, padding: 10 }}>
              <Text style={{ color: colors.amber, fontSize: 11, fontWeight: '800' }}>🏅 {badge}</Text>
            </View>
          ))}
        </Card>
      </ScrollView>
    );
  } else if (id === 'L1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '900' }}>AK</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>Akhil Krishnan</Text>
            <Text style={{ color: colors.secondary, fontSize: 10, marginTop: 3 }}>Degree Prelims • Kozhikode</Text>
          </View>
          <Text style={{ color: colors.saffron, fontSize: 10, fontWeight: '800' }}>Edit →</Text>
        </Card>
        {[
          ['Language Preference', language === 'ml' ? 'മലയാളം' : 'English', () => setLanguage(language === 'ml' ? 'en' : 'ml')],
          ['Theme', dark ? 'Dark' : 'Light', toggleTheme],
          ['Notifications', 'Enabled', () => undefined],
          ['Subscription', 'Free Demo • 18 queries left', () => undefined],
          ['Reset Demo', 'Restore initial app state', resetDemo],
        ].map(([label, value, action]) => (
          <Pressable key={String(label)} onPress={action as () => void}>
            <Card style={{ flexDirection: 'row', justifyContent: 'space-between', padding: spacing.md }}>
              <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700' }}>{String(label)}</Text>
              <Text style={{ color: String(label) === 'Reset Demo' ? colors.crimson : colors.secondary, fontSize: 10 }}>{String(value)}</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'L10') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          'Help Center & FAQs',
          'Contact Student Support',
          'Privacy Policy • DPDP Act',
          'Terms of Service',
          'Report a Technical Issue',
          'Logout',
          'Delete Demo Account',
        ].map((label, index) => (
          <Pressable key={label} onPress={() => index === 5 ? router.push('/B1') : index === 6 ? resetDemo() : undefined}>
            <Card style={{ padding: spacing.md, flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ color: index >= 5 ? colors.crimson : colors.text, fontSize: 12, fontWeight: '700' }}>{label}</Text>
              <Text style={{ color: colors.secondary }}>→</Text>
            </Card>
          </Pressable>
        ))}
      </ScrollView>
    );
  } else if (id === 'M1') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          ['Loading', 'Initializing local content...', colors.primary],
          ['Empty', 'No downloaded papers yet.', colors.secondary],
          ['Offline', 'You are offline. Saved content remains available.', colors.amber],
          ['Error', 'Could not load this section. Please retry.', colors.crimson],
        ].map(([title, subtitle, color]) => (
          <Card key={String(title)}>
            <Text style={{ color: String(color), fontSize: 12, fontWeight: '900' }}>{String(title)} State</Text>
            <Text style={{ color: colors.secondary, fontSize: 11, marginTop: 6 }}>{String(subtitle)}</Text>
            {title === 'Error' ? <PrimaryButton label="Retry" onPress={() => router.push('/C1')} style={{ marginTop: 10 }} /> : null}
          </Card>
        ))}
      </ScrollView>
    );
  } else if (id === 'M9') {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        {[
          'Notifications permission',
          'Storage permission for offline PDFs',
          'App update available',
          'Maintenance scheduled',
          'Confirm reset demo data',
        ].map((label, index) => (
          <Card key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontSize: 11, fontWeight: '800', flex: 1 }}>{label}</Text>
            <PrimaryButton label={index === 4 ? 'Reset' : 'Continue'} variant={index === 4 ? 'danger' : 'primary'} onPress={() => index === 4 ? resetDemo() : undefined} style={{ width: 100 }} />
          </Card>
        ))}
      </ScrollView>
    );
  } else {
    content = (
      <ScrollView contentContainerStyle={{ padding: spacing.md, gap: 10 }}>
        {header}
        <Card>
          <Text style={{ color: colors.text, fontSize: 14, fontWeight: '900' }}>{item.title}</Text>
          <Text style={{ color: colors.secondary, fontSize: 11, lineHeight: 18, marginTop: 6 }}>{item.subtitle}</Text>
          <PrimaryButton label="Go to Home" onPress={() => router.push('/C1')} style={{ marginTop: 14 }} />
        </Card>
      </ScrollView>
    );
  }

  return (
    <SafeAreaView style={containerStyle} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1, width: '100%', maxWidth: width > 600 ? 480 : undefined, alignSelf: 'center' }}>
        {content}
      </View>
      {!hideNav ? <BottomNavigation /> : null}
    </SafeAreaView>
  );
}
