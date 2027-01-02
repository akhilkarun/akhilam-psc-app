import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { SIDEBAR_NAV_SECTIONS } from '../../config/navigation';
import { type ScreenId, screenHref } from '../../config/routes';
import { useAppStore } from '../../store/appStore';
import { useAppTheme } from '../../theme';
import { runGuardedNavigation } from '../../utils/actionGuard';
import { AppLogo } from '../ui/AppPrimitives';

export function SidebarNavigation({ currentScreen }: { currentScreen: ScreenId }) {
  const router = useRouter();
  const { colors, layout, radius, spacing } = useAppTheme();
  const guest = useAppStore((state) => state.guest);
  const logoutDemo = useAppStore((state) => state.logoutDemo);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const role: 'student' | 'guest' = guest ? 'guest' : 'student';

  return (
    <View
      style={{
        width: layout.sidebarWidth,
        borderRightWidth: 1,
        borderRightColor: colors.border,
        backgroundColor: colors.surface,
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.sm,
      }}
    >
      <Pressable
        accessibilityRole="button"
        onPress={() => {
          const target = screenHref('C1');
          runGuardedNavigation(() => router.push(target), target);
        }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm,
          paddingHorizontal: spacing.sm,
          paddingBottom: spacing.md,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}
      >
        <AppLogo size={34} />
        <View style={{ flex: 1 }}>
          <Text style={{ color: colors.primary, fontWeight: '900', fontSize: 13 }}>
            AKHILAM <Text style={{ color: colors.saffron }}>PSC</Text>
          </Text>
          <Text style={{ color: colors.secondary, fontSize: 10 }}>
            {guest ? 'Guest Preview' : 'Akhil Krishnan'}
          </Text>
        </View>
      </Pressable>

      <ScrollView style={{ flex: 1, marginTop: spacing.sm }} showsVerticalScrollIndicator={false}>
        {SIDEBAR_NAV_SECTIONS.filter((section) => section.roles.includes(role)).map((section) => {
          const isCollapsed = Boolean(collapsed[section.id]);
          return (
            <View key={section.id} style={{ marginBottom: spacing.sm }}>
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  setCollapsed((prev) => ({ ...prev, [section.id]: !prev[section.id] }))
                }
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  paddingHorizontal: spacing.sm,
                  paddingVertical: spacing.xs,
                }}
              >
                <Text style={{ color: colors.secondary, fontSize: 10, fontWeight: '800', textTransform: 'uppercase' }}>
                  {section.title}
                </Text>
                <Text style={{ color: colors.secondary, fontSize: 10 }}>{isCollapsed ? '+' : '−'}</Text>
              </Pressable>

              {!isCollapsed
                ? section.items.map((item) => {
                    const active = item.screen === currentScreen;
                    return (
                      <Pressable
                        key={item.screen}
                        accessibilityRole="link"
                        accessibilityState={{ selected: active }}
                        onPress={() => {
                          if (item.screen === currentScreen) return;
                          const target = screenHref(item.screen);
                          runGuardedNavigation(() => router.push(target), target);
                        }}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          paddingHorizontal: spacing.sm,
                          paddingVertical: spacing.sm,
                          borderRadius: radius.sm,
                          backgroundColor: active ? colors.infoBg : 'transparent',
                        }}
                      >
                        <Text
                          numberOfLines={1}
                          style={{
                            color: active ? colors.primary : colors.text,
                            fontSize: 12,
                            fontWeight: active ? '800' : '600',
                            flex: 1,
                          }}
                        >
                          {item.label}
                        </Text>
                        {item.badge ? (
                          <View
                            style={{
                              backgroundColor: colors.saffron,
                              borderRadius: radius.full,
                              paddingHorizontal: 6,
                              paddingVertical: 1,
                            }}
                          >
                            <Text style={{ color: colors.onPrimary, fontSize: 9, fontWeight: '800' }}>
                              {item.badge}
                            </Text>
                          </View>
                        ) : null}
                      </Pressable>
                    );
                  })
                : null}
            </View>
          );
        })}
      </ScrollView>

      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: colors.border,
          paddingTop: spacing.sm,
          gap: spacing.xs,
        }}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const target = screenHref('L1');
            runGuardedNavigation(() => router.push(target), target);
          }}
          style={{ paddingHorizontal: spacing.sm, paddingVertical: spacing.xs }}
        >
          <Text style={{ color: colors.text, fontSize: 11, fontWeight: '700' }}>Profile & Settings</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            const target = screenHref('B1');
            runGuardedNavigation(() => {
              logoutDemo();
              router.push(target);
            }, target);
          }}
          style={{ paddingHorizontal: spacing.sm, paddingVertical: spacing.xs }}
        >
          <Text style={{ color: colors.crimson, fontSize: 11, fontWeight: '800' }}>Logout (Demo)</Text>
        </Pressable>
      </View>
    </View>
  );
}
