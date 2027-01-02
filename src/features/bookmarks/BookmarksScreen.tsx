import { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { type Href, useRouter } from 'expo-router';
import { Bell, Bookmark, BookOpen, ChevronRight, Headphones, HelpCircle, Trash2 } from 'lucide-react-native';
import { EmptyState, ErrorState, LoadingState } from '../../components/feedback/StateViews';
import { AppHeader } from '../../components/ui/AppPrimitives';
import { AppShell } from '../../layouts/AppShell';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import type { ApiError } from '../../types';
import { type ServerBookmark, workspaceApiService } from '../notes/services/workspaceApiService';

type FilterType = 'all' | ServerBookmark['type'];

const FILTERS: readonly { id: FilterType; labelEn: string; labelMl: string }[] = [
  { id: 'all', labelEn: 'All', labelMl: 'എല്ലാം' },
  { id: 'material', labelEn: 'Notes', labelMl: 'നോട്ടുകൾ' },
  { id: 'question', labelEn: 'Questions', labelMl: 'ചോദ്യങ്ങൾ' },
  { id: 'audiobook', labelEn: 'Audio', labelMl: 'ഓഡിയോ' },
  { id: 'psc_alert', labelEn: 'Alerts', labelMl: 'അറിയിപ്പുകൾ' },
];

export function BookmarksScreen() {
  const router = useRouter();
  const { colors, radius, spacing } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';

  const [filter, setFilter] = useState<FilterType>('all');
  const [items, setItems] = useState<ServerBookmark[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadBookmarks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await workspaceApiService.fetchBookmarks(filter === 'all' ? undefined : filter);
      setItems(data);
    } catch (err) {
      setError((err as ApiError).message || 'Unable to load bookmarks.');
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    loadBookmarks().catch(() => undefined);
  }, [loadBookmarks]);

  const handleRemove = async (bookmark: ServerBookmark) => {
    setItems((prev) => prev.filter((b) => b.id !== bookmark.id));
    try {
      await workspaceApiService.removeBookmark(bookmark.id);
    } catch {
      loadBookmarks().catch(() => undefined);
    }
  };

  const openBookmark = (bookmark: ServerBookmark) => {
    switch (bookmark.type) {
      case 'material':
        router.push(`/study-materials/${bookmark.item_id}` as Href);
        break;
      case 'audiobook':
        router.push(`/classes/audiobooks/${bookmark.item_id}` as Href);
        break;
      case 'psc_alert':
        router.push(`/psc-alerts/${bookmark.item_id}/ai-assistant` as Href);
        break;
      default:
        router.push('/bookmarks/mistakes' as Href);
    }
  };

  const getTypeMeta = (type: ServerBookmark['type']) => {
    switch (type) {
      case 'material':
        return { label: isMl ? 'പഠന നോട്ട്' : 'Study Material', Icon: BookOpen, color: colors.primary, bg: colors.primarySoft };
      case 'audiobook':
        return { label: isMl ? 'ഓഡിയോബുക്ക്' : 'Audiobook', Icon: Headphones, color: colors.secondaryBrand, bg: colors.secondaryBrandSoft };
      case 'psc_alert':
        return { label: isMl ? 'PSC അറിയിപ്പ്' : 'PSC Alert', Icon: Bell, color: colors.accent, bg: colors.accentSoft };
      default:
        return { label: isMl ? 'ചോദ്യം' : 'Question', Icon: HelpCircle, color: colors.primary, bg: colors.primarySoft };
    }
  };

  return (
    <AppShell
      currentScreen="L1"
      header={
        <AppHeader
          title={isMl ? 'ബുക്ക്‌മാർക്കുകൾ' : 'Bookmarks'}
          subtitle={isMl ? 'സൂക്ഷിച്ച നോട്ടുകളും ചോദ്യങ്ങളും' : 'Saved notes, audio & questions'}
          showBack
        />
      }
    >
      <View style={{ flex: 1, backgroundColor: colors.canvas }}>
        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingVertical: spacing.md, gap: 8 }}
          style={{ flexGrow: 0 }}
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <Pressable
                key={f.id}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                onPress={() => setFilter(f.id)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: radius.pill,
                  backgroundColor: active ? colors.buttonPrimaryBg : colors.surface,
                  borderWidth: 1,
                  borderColor: active ? colors.buttonPrimaryBg : colors.border,
                }}
              >
                <Text
                  style={{
                    color: active ? colors.buttonPrimaryText : colors.text,
                    fontSize: 12.5,
                    fontWeight: active ? '700' : '500',
                  }}
                >
                  {isMl ? f.labelMl : f.labelEn}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {loading && items.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <LoadingState message={isMl ? 'ബുക്ക്‌മാർക്കുകൾ ലോഡ് ചെയ്യുന്നു...' : 'Loading bookmarks...'} />
          </View>
        ) : error && items.length === 0 ? (
          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.lg }}>
            <ErrorState
              title={isMl ? 'ബുക്ക്‌മാർക്കുകൾ ലഭ്യമല്ല' : 'Bookmarks Unavailable'}
              message={error}
              onRetry={loadBookmarks}
            />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxl, gap: spacing.md }}
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={loadBookmarks} tintColor={colors.primary} />
            }
          >
            {items.length === 0 ? (
              <EmptyState
                title={isMl ? 'ബുക്ക്‌മാർക്കുകളൊന്നുമില്ല' : 'No bookmarks saved yet'}
                description={
                  isMl
                    ? 'പഠന നോട്ടുകളും പ്രധാന ചോദ്യങ്ങളും പിന്നീട് കാണാൻ ബുക്ക്‌മാർക്ക് ചെയ്യുക.'
                    : 'Bookmark study materials, audio lessons, or questions to revisit them quickly.'
                }
                actionLabel={isMl ? 'നോട്ടുകൾ തുറക്കുക' : 'Browse Study Notes'}
                onAction={() => router.push('/J1' as Href)}
              />
            ) : (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.lg,
                  overflow: 'hidden',
                }}
              >
                {items.map((item, idx) => {
                  const meta = getTypeMeta(item.type);
                  const Icon = meta.Icon;
                  const isLast = idx === items.length - 1;
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.row,
                        !isLast && {
                          borderBottomWidth: StyleSheet.hairlineWidth,
                          borderBottomColor: colors.divider,
                        },
                      ]}
                    >
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => openBookmark(item)}
                        style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}
                      >
                        <View style={[styles.iconBox, { backgroundColor: meta.bg, borderRadius: radius.md }]}>
                          <Icon size={18} color={meta.color} strokeWidth={1.9} />
                        </View>
                        <View style={{ flex: 1, gap: 2 }}>
                          <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '600' }}>
                            {item.collection_name || meta.label}
                          </Text>
                          <Text style={{ color: colors.secondary, fontSize: 12 }}>
                            {meta.label}
                            {item.created_at ? ` · ${item.created_at.slice(0, 10)}` : ''}
                          </Text>
                        </View>
                        <ChevronRight size={17} color={colors.textMuted} />
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Remove bookmark"
                        hitSlop={8}
                        onPress={() => void handleRemove(item)}
                        style={{ padding: 6 }}
                      >
                        <Trash2 size={17} color={colors.danger} strokeWidth={1.8} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              onPress={() => router.push('/bookmarks/mistakes' as Href)}
              style={[
                styles.row,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: radius.lg,
                  marginTop: 4,
                },
              ]}
            >
              <View style={[styles.iconBox, { backgroundColor: colors.dangerBg, borderRadius: radius.md }]}>
                <Bookmark size={18} color={colors.danger} strokeWidth={1.9} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700' }}>
                  {isMl ? 'തെറ്റിയ ചോദ്യങ്ങൾ (Mistake Pool)' : 'Mistake Pool'}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 12 }}>
                  {isMl ? 'തെറ്റിച്ച ചോദ്യങ്ങൾ വീണ്ടും പരിശീലിക്കുക' : 'Retry previously missed questions'}
                </Text>
              </View>
              <ChevronRight size={18} color={colors.textMuted} />
            </Pressable>
          </ScrollView>
        )}
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    minHeight: 58,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
