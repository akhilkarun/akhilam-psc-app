import { type ComponentType, useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { Href } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  BookText,
  Brain,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  FileText,
  GraduationCap,
  Headphones,
  History,
  LayoutGrid,
  Newspaper,
  NotebookPen,
  PlayCircle,
  UsersRound,
  X,
} from 'lucide-react-native';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';

type TileDef = {
  id: string;
  labelEn: string;
  labelMl: string;
  Icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  route?: Href;
  isMore?: boolean;
};

const PRIMARY_TILES: readonly TileDef[] = [
  { id: 'materials', labelEn: 'Study\nMaterials', labelMl: 'പഠന\nനോട്ടുകൾ', Icon: BookOpen, route: '/J1' as Href },
  { id: 'videos', labelEn: 'Video\nClasses', labelMl: 'വീഡിയോ\nക്ലാസുകൾ', Icon: PlayCircle, route: '/classes' as Href },
  { id: 'audiobooks', labelEn: 'Audio\nBooks', labelMl: 'ഓഡിയോ\nബുക്കുകൾ', Icon: Headphones, route: '/classes/audiobooks' as Href },
  { id: 'mocks', labelEn: 'Mock\nTests', labelMl: 'മോക്ക്\nടെസ്റ്റുകൾ', Icon: ClipboardCheck, route: '/G1' as Href },
  { id: 'pyq', labelEn: 'Previous\nPapers', labelMl: 'മുൻവർഷ\nപേപ്പർ', Icon: FileText, route: '/E1' as Href },
  { id: 'performance', labelEn: 'Performance', labelMl: 'പ്രകടനം', Icon: BarChart3, route: '/K1' as Href },
  { id: 'alerts', labelEn: 'Exam\nUpdates', labelMl: 'പരീക്ഷാ\nഅറിയിപ്പ്', Icon: CalendarClock, route: '/C6' as Href },
  { id: 'more', labelEn: 'More', labelMl: 'കൂടുതൽ', Icon: LayoutGrid, isMore: true },
];

const MORE_ITEMS: readonly {
  id: string;
  labelEn: string;
  labelMl: string;
  descEn: string;
  descMl: string;
  Icon: ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  route: Href;
}[] = [
  {
    id: 'daily-quiz',
    labelEn: 'Daily Quiz',
    labelMl: 'ഡെയ്‌ലി ക്വിസ്',
    descEn: 'Quick daily timed practice',
    descMl: 'വേഗത്തിലുള്ള ദൈനംദിന ക്വിസ്',
    Icon: Brain,
    route: '/daily-quiz' as Href,
  },
  {
    id: 'subjects',
    labelEn: 'Subjects & Topics',
    labelMl: 'വിഷയങ്ങളും ടോപ്പിക്കുകളും',
    descEn: 'Browse full subject hierarchy',
    descMl: 'വിഷയാധിഷ്ഠിത പഠനം',
    Icon: BookText,
    route: '/subjects' as Href,
  },
  {
    id: 'syllabus',
    labelEn: 'Exam Syllabus',
    labelMl: 'പരീക്ഷാ സിലബസ്',
    descEn: 'Official syllabus PDF & marks',
    descMl: 'സിലബസ് PDF & മാർക്ക് വിതരണം',
    Icon: GraduationCap,
    route: '/D7' as Href,
  },
  {
    id: 'current-affairs',
    labelEn: 'Current Affairs',
    labelMl: 'ആനുകാലിക വിഷയങ്ങൾ',
    descEn: 'Daily PSC news digests',
    descMl: 'പ്രതിദിന ആനുകാലിക വിവരങ്ങൾ',
    Icon: Newspaper,
    route: '/current-affairs' as Href,
  },
  {
    id: 'bookmarks',
    labelEn: 'Bookmarks',
    labelMl: 'ബുക്ക്‌മാർക്കുകൾ',
    descEn: 'Saved notes, audio & questions',
    descMl: 'സൂക്ഷിച്ച നോട്ടുകളും ചോദ്യങ്ങളും',
    Icon: Bookmark,
    route: '/bookmarks' as Href,
  },
  {
    id: 'community',
    labelEn: 'Study Community',
    labelMl: 'പഠന കൂട്ടായ്മ',
    descEn: 'Groups, doubts & quiz battles',
    descMl: 'ചർച്ചകളും ക്വിസ് ബാറ്റിലുകളും',
    Icon: UsersRound,
    route: '/community' as Href,
  },
  {
    id: 'history',
    labelEn: 'Learning History',
    labelMl: 'പഠന ചരിത്രം',
    descEn: 'Recent exams, videos & audio',
    descMl: 'അടുത്തിടെ കണ്ട ക്ലാസുകളും പരീക്ഷകളും',
    Icon: History,
    route: '/learning-history' as Href,
  },
  {
    id: 'personal-notes',
    labelEn: 'Personal Notes',
    labelMl: 'എന്റെ കുറിപ്പുകൾ',
    descEn: 'Your own saved study reminders',
    descMl: 'സ്വന്തം പഠന കുറിപ്പുകൾ',
    Icon: NotebookPen,
    route: '/J7' as Href,
  },
];

export function QuickAccessGrid({ onNavigate }: { onNavigate: (route: Href) => void }) {
  const { width } = useWindowDimensions();
  const { colors, interaction, radius, shadows } = useAppTheme();
  const language = useAppStore((state) => state.language);
  const isMl = language === 'ml';
  const [moreOpen, setMoreOpen] = useState(false);

  const itemBasis = width < 340 ? '48%' : '23.2%';

  return (
    <View style={styles.section}>
      <View style={styles.grid}>
        {PRIMARY_TILES.map((tile) => {
          const Icon = tile.Icon;
          const badgeColors: readonly [string, string] =
            tile.id === 'more'
              ? [colors.accent, colors.warning]
              : tile.id === 'videos' || tile.id === 'audiobooks'
                ? [colors.secondaryBrand, colors.primary]
                : tile.id === 'alerts'
                  ? ['#F59E0B', '#D97706']
                  : tile.id === 'performance'
                    ? [colors.success, '#0D9488']
                    : [colors.primary, colors.secondaryBrand];

          return (
            <Pressable
              key={tile.id}
              accessibilityRole="button"
              accessibilityLabel={(isMl ? tile.labelMl : tile.labelEn).replace('\n', ' ')}
              onPress={() => {
                if (tile.isMore) {
                  setMoreOpen(true);
                } else if (tile.route) {
                  onNavigate(tile.route);
                }
              }}
              style={({ pressed }) => [
                styles.tile,
                Platform.OS === 'ios' ? shadows.card : null,
                {
                  flexBasis: itemBasis,
                  borderRadius: radius.lg,
                  backgroundColor: colors.glassFillStrong,
                  borderColor: colors.glassBorder,
                  borderTopColor: colors.glassHighlight,
                  opacity: pressed ? 0.88 : 1,
                  transform: [{ scale: pressed ? interaction.pressScale : 1 }],
                },
              ]}
            >
              <LinearGradient
                colors={badgeColors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconWrap}
              >
                <Icon size={20} color="#FFFFFF" strokeWidth={2.1} />
              </LinearGradient>
              <Text
                numberOfLines={2}
                style={[styles.tileTitle, { color: colors.ink }]}
              >
                {isMl ? tile.labelMl : tile.labelEn}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Frosted "More" Bottom Sheet */}
      <Modal
        transparent
        visible={moreOpen}
        animationType="slide"
        onRequestClose={() => setMoreOpen(false)}
      >
        <Pressable
          onPress={() => setMoreOpen(false)}
          style={[styles.backdrop, { backgroundColor: colors.overlay }]}
        >
          <Pressable
            onPress={() => undefined}
            style={[
              styles.sheet,
              {
                backgroundColor: colors.surface,
                borderTopLeftRadius: 26,
                borderTopRightRadius: 26,
                borderColor: colors.glassBorder,
              },
            ]}
          >
            <View style={[styles.handle, { backgroundColor: colors.borderStrong }]} />
            <View style={styles.sheetHeader}>
              <Text style={{ color: colors.text, fontSize: 18, fontWeight: '800' }}>
                {isMl ? 'കൂടുതൽ സൗകര്യങ്ങൾ' : 'More Features'}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close menu"
                onPress={() => setMoreOpen(false)}
                style={{
                  width: 34,
                  height: 34,
                  borderRadius: 17,
                  backgroundColor: colors.surfaceSubtle,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={18} color={colors.text} strokeWidth={2} />
              </Pressable>
            </View>

            <ScrollView contentContainerStyle={{ paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
              {MORE_ITEMS.map((item, idx) => {
                const Icon = item.Icon;
                const isLast = idx === MORE_ITEMS.length - 1;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    onPress={() => {
                      setMoreOpen(false);
                      onNavigate(item.route);
                    }}
                    style={({ pressed }) => [
                      styles.moreRow,
                      !isLast && {
                        borderBottomWidth: StyleSheet.hairlineWidth,
                        borderBottomColor: colors.divider,
                      },
                      { backgroundColor: pressed ? colors.surfaceSubtle : 'transparent' },
                    ]}
                  >
                    <View
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 11,
                        backgroundColor: colors.primarySoft,
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <Icon size={18} color={colors.primary} strokeWidth={2} />
                    </View>
                    <View style={{ flex: 1, gap: 1 }}>
                      <Text style={{ color: colors.text, fontSize: 14.5, fontWeight: '700' }}>
                        {isMl ? item.labelMl : item.labelEn}
                      </Text>
                      <Text style={{ color: colors.secondary, fontSize: 12 }}>
                        {isMl ? item.descMl : item.descEn}
                      </Text>
                    </View>
                    <ChevronRight size={17} color={colors.textMuted} strokeWidth={1.8} />
                  </Pressable>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 10,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 10,
  },
  tile: {
    flexGrow: 0,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 7,
    height: 100,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tileTitle: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 14.5,
  },
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '78%',
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
  },
});
