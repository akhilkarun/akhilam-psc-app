import { View } from 'react-native';
import type { DashboardIconName } from '../../types/dashboard';

export function DashboardIcon({
  name,
  color = '#1B439B',
  size = 20,
}: {
  name: DashboardIconName;
  color?: string;
  size?: number;
}) {
  const s = size;

  switch (name) {
    case 'book':
    case 'learn':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.82,
              height: s * 0.68,
              borderRadius: 3,
              borderWidth: 1.8,
              borderColor: color,
              flexDirection: 'row',
              overflow: 'hidden',
            }}
          >
            <View style={{ flex: 1, borderRightWidth: 1.4, borderRightColor: color }} />
            <View style={{ flex: 1 }} />
          </View>
        </View>
      );

    case 'clipboard':
    case 'practice':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.4,
              height: 3,
              borderRadius: 1.5,
              backgroundColor: color,
              marginBottom: -1.5,
              zIndex: 1,
            }}
          />
          <View
            style={{
              width: s * 0.72,
              height: s * 0.8,
              borderRadius: 3,
              borderWidth: 1.8,
              borderColor: color,
              padding: 3,
              justifyContent: 'center',
              gap: 2.5,
            }}
          >
            <View style={{ height: 1.8, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: '75%', height: 1.8, backgroundColor: color, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'file':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.68,
              height: s * 0.82,
              borderRadius: 3,
              borderWidth: 1.8,
              borderColor: color,
              padding: 3,
              justifyContent: 'center',
              gap: 2.5,
            }}
          >
            <View style={{ height: 1.8, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ height: 1.8, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: '65%', height: 1.8, backgroundColor: color, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'newspaper':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.82,
              height: s * 0.72,
              borderRadius: 3,
              borderWidth: 1.8,
              borderColor: color,
              padding: 2.5,
              justifyContent: 'space-between',
            }}
          >
            <View style={{ width: '55%', height: 4, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ height: 1.6, backgroundColor: color, borderRadius: 1 }} />
            <View style={{ width: '80%', height: 1.6, backgroundColor: color, borderRadius: 1 }} />
          </View>
        </View>
      );

    case 'zap':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.55,
              height: s * 0.55,
              borderRadius: 2,
              borderWidth: 2,
              borderColor: color,
              transform: [{ rotate: '45deg' }],
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: s * 0.2, height: s * 0.2, borderRadius: 2, backgroundColor: color }} />
          </View>
        </View>
      );

    case 'cap':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.84,
              height: s * 0.34,
              borderRadius: 2,
              borderWidth: 1.8,
              borderColor: color,
            }}
          />
          <View
            style={{
              width: s * 0.48,
              height: s * 0.24,
              borderBottomLeftRadius: 4,
              borderBottomRightRadius: 4,
              borderWidth: 1.8,
              borderTopWidth: 0,
              borderColor: color,
            }}
          />
        </View>
      );

    case 'bookmark':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.56,
              height: s * 0.78,
              borderRadius: 2.5,
              borderWidth: 1.8,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingBottom: 2,
            }}
          >
            <View
              style={{
                width: 6,
                height: 6,
                borderRadius: 3,
                backgroundColor: color,
              }}
            />
          </View>
        </View>
      );

    case 'users':
    case 'community':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 2 }}>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, borderWidth: 1.6, borderColor: color }} />
              <View
                style={{
                  width: 10,
                  height: 5,
                  borderTopLeftRadius: 5,
                  borderTopRightRadius: 5,
                  borderWidth: 1.6,
                  borderBottomWidth: 0,
                  borderColor: color,
                  marginTop: 1,
                }}
              />
            </View>
            <View style={{ alignItems: 'center' }}>
              <View style={{ width: 5, height: 5, borderRadius: 2.5, borderWidth: 1.5, borderColor: color }} />
              <View
                style={{
                  width: 8,
                  height: 4,
                  borderTopLeftRadius: 4,
                  borderTopRightRadius: 4,
                  borderWidth: 1.5,
                  borderBottomWidth: 0,
                  borderColor: color,
                  marginTop: 1,
                }}
              />
            </View>
          </View>
        </View>
      );

    case 'bell':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.62,
              height: s * 0.62,
              borderTopLeftRadius: s * 0.31,
              borderTopRightRadius: s * 0.31,
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
              borderWidth: 1.8,
              borderColor: color,
            }}
          />
          <View style={{ width: 4, height: 2.5, borderRadius: 1.5, backgroundColor: color, marginTop: 1.5 }} />
        </View>
      );

    case 'clock':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.78,
              height: s * 0.78,
              borderRadius: s * 0.39,
              borderWidth: 1.8,
              borderColor: color,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 1.8, height: s * 0.22, backgroundColor: color, marginBottom: s * 0.08 }} />
            <View
              style={{
                width: s * 0.2,
                height: 1.8,
                backgroundColor: color,
                marginLeft: s * 0.14,
                marginTop: -s * 0.1,
              }}
            />
          </View>
        </View>
      );

    case 'trophy':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.62,
              height: s * 0.48,
              borderBottomLeftRadius: 6,
              borderBottomRightRadius: 6,
              borderWidth: 1.8,
              borderColor: color,
            }}
          />
          <View style={{ width: 2, height: s * 0.18, backgroundColor: color }} />
          <View style={{ width: s * 0.44, height: 2, borderRadius: 1, backgroundColor: color }} />
        </View>
      );

    case 'flame':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.56,
              height: s * 0.72,
              borderTopLeftRadius: s * 0.35,
              borderTopRightRadius: 2,
              borderBottomLeftRadius: s * 0.28,
              borderBottomRightRadius: s * 0.28,
              borderWidth: 1.8,
              borderColor: color,
              transform: [{ rotate: '15deg' }],
            }}
          />
        </View>
      );

    case 'home':
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View
            style={{
              width: s * 0.72,
              height: s * 0.36,
              borderTopLeftRadius: 4,
              borderTopRightRadius: 4,
              borderWidth: 1.8,
              borderBottomWidth: 0,
              borderColor: color,
            }}
          />
          <View
            style={{
              width: s * 0.64,
              height: s * 0.36,
              borderBottomLeftRadius: 2,
              borderBottomRightRadius: 2,
              borderWidth: 1.8,
              borderTopWidth: 0,
              borderColor: color,
            }}
          />
        </View>
      );

    case 'profile':
    default:
      return (
        <View style={{ width: s, height: s, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 7, height: 7, borderRadius: 3.5, borderWidth: 1.8, borderColor: color, marginBottom: 1.5 }} />
          <View
            style={{
              width: 13,
              height: 6,
              borderTopLeftRadius: 6.5,
              borderTopRightRadius: 6.5,
              borderWidth: 1.8,
              borderBottomWidth: 0,
              borderColor: color,
            }}
          />
        </View>
      );
  }
}
