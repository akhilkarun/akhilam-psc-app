import { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  type ImageSourcePropType,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const COLORS = {
  blue: '#1F4FD8',
  navy: '#14338F',
  orange: '#F57C1F',
  yellow: '#FBBF24',
  bg: '#FFFFFF',
  track: '#E8ECF8',
} as const;

const DEFAULT_LOGO = require('../../assets/splash-icon.png') as ImageSourcePropType;

export type AnimatedSplashScreenProps = {
  onFinish?: () => void;
  logoSource?: ImageSourcePropType;
  duration?: number;
};

export function AnimatedSplashScreen({
  onFinish,
  logoSource = DEFAULT_LOGO,
  duration = 3000,
}: AnimatedSplashScreenProps) {
  const { width: windowWidth } = useWindowDimensions();
  const logoSize = Math.min(windowWidth * 0.8, 340);
  const trackWidth = Math.min(windowWidth * 0.58, 260);
  const [reduceMotion, setReduceMotion] = useState(false);

  const logoScale = useRef(new Animated.Value(0.55)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoLift = useRef(new Animated.Value(24)).current;
  const logoFloat = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  const rings = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const dots = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const sparkles = useRef([0, 1, 2, 3, 4, 5].map(() => new Animated.Value(0))).current;

  const barFade = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;

  const screenOpacity = useRef(new Animated.Value(1)).current;
  const exitScale = useRef(new Animated.Value(1)).current;

  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) setReduceMotion(enabled);
      })
      .catch(() => {
        if (active) setReduceMotion(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) {
      logoOpacity.setValue(1);
      logoScale.setValue(1);
      logoLift.setValue(0);
      barFade.setValue(1);
      progress.setValue(1);
      const timer = setTimeout(() => {
        onFinishRef.current?.();
      }, 400);
      return () => clearTimeout(timer);
    }

    const loops: Animated.CompositeAnimation[] = [];

    // 1) Logo entrance: fade + spring pop + rise
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 5,
        tension: 60,
        useNativeDriver: true,
      }),
      Animated.timing(logoLift, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.back(1.4)),
        useNativeDriver: true,
      }),
    ]).start();

    // 2) Soft glow pulse behind logo
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(glow, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    glowLoop.start();
    loops.push(glowLoop);

    // 3) Gentle floating after entrance
    const floatTimer = setTimeout(() => {
      const floatLoop = Animated.loop(
        Animated.sequence([
          Animated.timing(logoFloat, {
            toValue: -8,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
          Animated.timing(logoFloat, {
            toValue: 0,
            duration: 1500,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),
      );
      floatLoop.start();
      loops.push(floatLoop);
    }, 800);

    // 4) Ripple rings (orange, blue, yellow) expanding outward
    rings.forEach((val, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 650),
          Animated.timing(val, {
            toValue: 1,
            duration: 2000,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
        ]),
      );
      loop.start();
      loops.push(loop);
    });

    // 5) Twinkling sparkles around the logo
    sparkles.forEach((val, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 280),
          Animated.timing(val, {
            toValue: 1,
            duration: 700,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 700,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay(900),
        ]),
      );
      loop.start();
      loops.push(loop);
    });

    // 6) Bouncing loader dots (blue, orange, yellow)
    dots.forEach((val, i) => {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(val, {
            toValue: 1,
            duration: 360,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.timing(val, {
            toValue: 0,
            duration: 360,
            easing: Easing.in(Easing.quad),
            useNativeDriver: true,
          }),
          Animated.delay((2 - i) * 160 + 200),
        ]),
      );
      loop.start();
      loops.push(loop);
    });

    // 7) Progress bar fades in, then fills; when done -> exit transition
    const fillDuration = Math.max(400, duration - 900);
    Animated.sequence([
      Animated.delay(500),
      Animated.timing(barFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.timing(progress, {
        toValue: 1,
        duration: fillDuration,
        easing: Easing.bezier(0.4, 0.0, 0.2, 1),
        useNativeDriver: true,
      }),
      Animated.delay(150),
      Animated.parallel([
        Animated.timing(exitScale, {
          toValue: 1.12,
          duration: 450,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(screenOpacity, {
          toValue: 0,
          duration: 450,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
    ]).start(({ finished }) => {
      if (finished) {
        onFinishRef.current?.();
      }
    });

    return () => {
      clearTimeout(floatTimer);
      loops.forEach((loop) => loop.stop());
    };
  }, [
    barFade,
    dots,
    duration,
    exitScale,
    glow,
    logoFloat,
    logoLift,
    logoOpacity,
    logoScale,
    progress,
    reduceMotion,
    rings,
    screenOpacity,
    sparkles,
  ]);

  const ringColors = [COLORS.orange, COLORS.blue, COLORS.yellow] as const;
  const ringStyle = (val: Animated.Value, color: string) => ({
    borderColor: color,
    opacity: val.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.55, 0] }),
    transform: [
      { scale: val.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1.55] }) },
    ],
  });

  const radiusOffset = logoSize * 0.52;
  const sparklePos = [
    { x: -radiusOffset, y: -radiusOffset * 0.55, c: COLORS.yellow, s: 14 },
    { x: radiusOffset, y: -radiusOffset * 0.7, c: COLORS.orange, s: 12 },
    { x: -radiusOffset * 1.05, y: radiusOffset * 0.2, c: COLORS.blue, s: 10 },
    { x: radiusOffset * 1.05, y: radiusOffset * 0.35, c: COLORS.yellow, s: 12 },
    { x: -radiusOffset * 0.6, y: radiusOffset * 0.85, c: COLORS.orange, s: 10 },
    { x: radiusOffset * 0.65, y: radiusOffset * 0.9, c: COLORS.blue, s: 12 },
  ] as const;

  const barTranslate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-trackWidth, 0],
  });

  const dotColors = [COLORS.blue, COLORS.orange, COLORS.yellow] as const;

  return (
    <Animated.View style={[styles.container, { opacity: screenOpacity }]}>
      <StatusBar style="dark" />

      {/* soft decorative blobs */}
      <View
        style={[
          styles.blob,
          {
            width: windowWidth * 0.9,
            height: windowWidth * 0.9,
            top: -windowWidth * 0.45,
            right: -windowWidth * 0.35,
            backgroundColor: 'rgba(31,79,216,0.06)',
          },
        ]}
      />
      <View
        style={[
          styles.blob,
          {
            width: windowWidth * 0.8,
            height: windowWidth * 0.8,
            bottom: -windowWidth * 0.4,
            left: -windowWidth * 0.35,
            backgroundColor: 'rgba(245,124,31,0.07)',
          },
        ]}
      />

      <Animated.View style={[styles.center, { transform: [{ scale: exitScale }] }]}>
        <View style={[styles.logoWrap, { width: logoSize, height: logoSize }]}>
          {/* ripple rings */}
          {rings.map((val, i) => (
            <Animated.View
              key={`ring-${i}`}
              style={[
                styles.ring,
                {
                  width: logoSize * 0.8,
                  height: logoSize * 0.8,
                  borderRadius: logoSize * 0.4,
                },
                ringStyle(val, ringColors[i]),
              ]}
            />
          ))}

          {/* glow */}
          <Animated.View
            style={[
              styles.glow,
              {
                width: logoSize * 0.85,
                height: logoSize * 0.85,
                borderRadius: logoSize * 0.425,
                opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.3] }),
                transform: [
                  { scale: glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.1] }) },
                ],
              },
            ]}
          />

          {/* sparkles */}
          {sparkles.map((val, i) => {
            const p = sparklePos[i];
            return (
              <Animated.View
                key={`sp-${i}`}
                style={[
                  styles.sparkle,
                  {
                    width: p.s,
                    height: p.s,
                    backgroundColor: p.c,
                    left: logoSize / 2 + p.x - p.s / 2,
                    top: logoSize / 2 + p.y - p.s / 2,
                    opacity: val,
                    transform: [
                      { rotate: '45deg' },
                      { scale: val.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1.2] }) },
                    ],
                  },
                ]}
              />
            );
          })}

          {/* logo image */}
          <Animated.Image
            source={logoSource}
            resizeMode="contain"
            accessibilityLabel="AKHILAM PSC Learning App"
            style={{
              width: logoSize,
              height: logoSize,
              opacity: logoOpacity,
              transform: [
                { translateY: Animated.add(logoLift, logoFloat) },
                { scale: logoScale },
              ],
            }}
          />
        </View>

        {/* loader */}
        <Animated.View style={[styles.loader, { opacity: barFade }]}>
          <View style={[styles.track, { width: trackWidth }]}>
            <Animated.View
              style={[styles.barFill, { width: trackWidth, transform: [{ translateX: barTranslate }] }]}
            >
              <View style={styles.barBlue} />
              <View style={styles.barOrange} />
            </Animated.View>
          </View>

          <View style={styles.dotsRow}>
            {dots.map((val, i) => (
              <Animated.View
                key={`dot-${i}`}
                style={[
                  styles.dot,
                  {
                    backgroundColor: dotColors[i],
                    opacity: val.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
                    transform: [
                      { translateY: val.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) },
                      { scale: val.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) },
                    ],
                  },
                ]}
              />
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.bg,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderWidth: 3,
  },
  glow: {
    position: 'absolute',
    backgroundColor: COLORS.yellow,
  },
  sparkle: {
    position: 'absolute',
    borderRadius: 2,
  },
  loader: {
    marginTop: 28,
    alignItems: 'center',
  },
  track: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.track,
    overflow: 'hidden',
  },
  barFill: {
    height: 6,
    flexDirection: 'row',
  },
  barBlue: {
    flex: 1,
    backgroundColor: COLORS.blue,
    borderTopLeftRadius: 3,
    borderBottomLeftRadius: 3,
  },
  barOrange: {
    width: 36,
    backgroundColor: COLORS.orange,
    borderRadius: 3,
  },
  dotsRow: {
    flexDirection: 'row',
    marginTop: 22,
    height: 20,
    alignItems: 'flex-end',
  },
  dot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginHorizontal: 5,
  },
  blob: {
    position: 'absolute',
    borderRadius: 999,
  },
});

export default AnimatedSplashScreen;
