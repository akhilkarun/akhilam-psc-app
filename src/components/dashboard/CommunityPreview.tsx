import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COMMUNITY_PREVIEW_POSTS } from '../../data/dashboardData';
import { useTranslation } from '../../i18n';
import { useAppTheme } from '../../theme';

export function CommunityPreview({ onJoinDiscussion }: { onJoinDiscussion: () => void }) {
  const { dark, colors } = useAppTheme();
  const { t } = useTranslation();

  return (
    <View style={styles.section}>
      <View style={styles.headerWrap}>
        <Text style={[styles.sectionTitle, { color: dark ? colors.text : '#102A6B' }]}>
          {t('dashboard.communityTitle')}
        </Text>
        <Text style={[styles.sectionSubtitle, { color: dark ? colors.secondary : '#5B6B84' }]}>
          {t('dashboard.communitySubtitle')}
        </Text>
      </View>

      <View
        style={[
          styles.containerCard,
          {
            backgroundColor: dark ? colors.surface : '#FFFFFF',
            borderColor: dark ? colors.border : '#E2E8F0',
          },
        ]}
      >
        {COMMUNITY_PREVIEW_POSTS.map((post, index) => (
          <Pressable
            key={post.id}
            accessibilityRole="button"
            onPress={onJoinDiscussion}
            style={[
              styles.postRow,
              index < COMMUNITY_PREVIEW_POSTS.length - 1
                ? { borderBottomWidth: 1, borderBottomColor: dark ? colors.border : '#F1F5F9' }
                : null,
            ]}
          >
            <View style={[styles.avatar, { backgroundColor: post.avatarBg }]}>
              <Text style={styles.avatarText}>{post.initials}</Text>
            </View>
            <View style={styles.postBody}>
              <View style={styles.postMeta}>
                <Text style={[styles.userName, { color: dark ? colors.text : '#102A6B' }]}>
                  {t(post.userKey)}
                </Text>
                <Text style={[styles.timeText, { color: dark ? colors.secondary : '#5B6B84' }]}>
                  {t(post.timeKey)}
                </Text>
              </View>
              <Text style={[styles.questionText, { color: dark ? colors.text : '#152746' }]}>
                {t(post.questionKey)}
              </Text>
              <Text style={[styles.repliesText, { color: dark ? colors.cobalt : '#1B439B' }]}>
                {post.repliesCount} {t('dashboard.repliesLabel')}
              </Text>
            </View>
          </Pressable>
        ))}

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('dashboard.joinDiscussion')}
          onPress={onJoinDiscussion}
          style={({ pressed }) => [styles.joinBtn, { opacity: pressed ? 0.86 : 1 }]}
        >
          <Text style={styles.joinBtnText}>{t('dashboard.joinDiscussion')} →</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  headerWrap: {
    gap: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  sectionSubtitle: {
    fontSize: 12,
  },
  containerCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  postRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    paddingBottom: 12,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  postBody: {
    flex: 1,
    gap: 3,
  },
  postMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  userName: {
    fontSize: 12,
    fontWeight: '800',
  },
  timeText: {
    fontSize: 10,
  },
  questionText: {
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  repliesText: {
    fontSize: 10.5,
    fontWeight: '700',
    marginTop: 2,
  },
  joinBtn: {
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: '#1B439B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
  },
});
