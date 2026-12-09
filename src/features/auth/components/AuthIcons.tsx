import { View } from 'react-native';

export function UserIcon({ color = '#68758A' }: { color?: string }) {
  return (
    <View style={{ width: 18, height: 18, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 7,
          height: 7,
          borderRadius: 3.5,
          borderWidth: 1.6,
          borderColor: color,
          marginBottom: 1.5,
        }}
      />
      <View
        style={{
          width: 13,
          height: 6,
          borderTopLeftRadius: 6.5,
          borderTopRightRadius: 6.5,
          borderWidth: 1.6,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  );
}

export function EyeIcon({ visible, color = '#68758A' }: { visible: boolean; color?: string }) {
  return (
    <View style={{ width: 20, height: 18, alignItems: 'center', justifyContent: 'center' }}>
      <View
        style={{
          width: 18,
          height: 11,
          borderRadius: 9,
          borderWidth: 1.6,
          borderColor: color,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            width: 5,
            height: 5,
            borderRadius: 2.5,
            backgroundColor: color,
          }}
        />
      </View>
      {!visible ? (
        <View
          style={{
            position: 'absolute',
            width: 20,
            height: 1.8,
            backgroundColor: color,
            transform: [{ rotate: '-35deg' }],
            borderRadius: 1,
          }}
        />
      ) : null}
    </View>
  );
}
