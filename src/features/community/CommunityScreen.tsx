import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { AppHeader, Card, LanguageToggle } from '../../components/ui/AppPrimitives';
import { COMMUNITY_PREVIEW_POSTS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { AppShell } from '../../layouts/AppShell';
import { useAppTheme } from '../../theme';

type LocalPost = {
  id: string;
  author: string;
  initials: string;
  avatarBg: string;
  time: string;
  question: string;
  replies: number;
};

export function CommunityScreen() {
  const router = useRouter();
  const { dark, colors, radius, spacing } = useAppTheme();
  const { t } = useTranslation();

  const [draft, setDraft] = useState('');
  const [customPosts, setCustomPosts] = useState<LocalPost[]>([]);

  const handlePost = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setCustomPosts((prev) => [
      {
        id: `local-${Date.now()}`,
        author: 'Rahul',
        initials: 'RK',
        avatarBg: '#1B439B',
        time: 'Just now',
        question: trimmed,
        replies: 0,
      },
      ...prev,
    ]);
    setDraft('');
  };

  const header = (
    <AppHeader
      title={t('dashboard.communityPageTitle')}
      subtitle={t('dashboard.communityTitle')}
      onBack={() => router.back()}
      right={<LanguageToggle />}
    />
  );

  return (
    <AppShell currentScreen="C1" header={header}>
      <ScrollView
        contentContainerStyle={{ padding: spacing.md, gap: 12, paddingBottom: 28 }}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={{ backgroundColor: '#1B439B', borderWidth: 0 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 15, fontWeight: '800' }}>
            {t('dashboard.communityTitle')}
          </Text>
          <Text style={{ color: '#DBEAFE', fontSize: 12, marginTop: 4, lineHeight: 18 }}>
            {t('dashboard.communityPageSubtitle')}
          </Text>
        </Card>

        <View
          style={[
            styles.composer,
            {
              backgroundColor: colors.surface,
              borderColor: dark ? colors.border : '#DCE3EF',
              borderRadius: radius.md,
            },
          ]}
        >
          <TextInput
            accessibilityLabel={t('dashboard.askDoubtPlaceholder')}
            value={draft}
            onChangeText={setDraft}
            placeholder={t('dashboard.askDoubtPlaceholder')}
            placeholderTextColor={colors.secondary}
            style={{ flex: 1, color: colors.text, fontSize: 13 }}
          />
          <Pressable
            accessibilityRole="button"
            onPress={handlePost}
            style={{
              backgroundColor: '#1B439B',
              borderRadius: radius.sm,
              paddingHorizontal: 14,
              paddingVertical: 10,
            }}
          >
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '800' }}>
              {t('dashboard.postDoubt')}
            </Text>
          </Pressable>
        </View>

        {customPosts.map((post) => (
          <Card key={post.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.avatar, { backgroundColor: post.avatarBg }]}>
                <Text style={styles.avatarText}>{post.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '800' }}>{post.author}</Text>
                <Text style={{ color: colors.secondary, fontSize: 10 }}>{post.time}</Text>
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>{post.question}</Text>
            <Text style={{ color: '#1B439B', fontSize: 11, fontWeight: '700' }}>
              {post.replies} {t('dashboard.repliesLabel')}
            </Text>
          </Card>
        ))}

        {COMMUNITY_PREVIEW_POSTS.map((post) => (
          <Card key={post.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={[styles.avatar, { backgroundColor: post.avatarBg }]}>
                <Text style={styles.avatarText}>{post.initials}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 12.5, fontWeight: '800' }}>
                  {t(post.userKey)}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 10 }}>{t(post.timeKey)}</Text>
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 13, lineHeight: 19 }}>
              {t(post.questionKey)}
            </Text>
            <Text style={{ color: '#1B439B', fontSize: 11, fontWeight: '700' }}>
              {post.repliesCount} {t('dashboard.repliesLabel')}
            </Text>
          </Card>
        ))}
      </ScrollView>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  composer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1.5,
    padding: 8,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
});
