/**
 * @file Toast/Snackbar notification component
 * Displays transient messages (error, success, info) with auto-dismiss.
 */

import React, {
  useCallback,
  useEffect,
  useImperativeHandle,
  forwardRef,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {COLORS, FONT_SIZES, SPACING, RADIUS} from '../../constants';

export type ToastType = 'error' | 'success' | 'info' | 'warning';

export interface ToastMessage {
  message: string;
  type?: ToastType;
  duration?: number;
}

export interface ToastRef {
  show: (msg: ToastMessage) => void;
  hide: () => void;
}

const TYPE_CONFIG: Record<
  ToastType,
  {bg: string; icon: string; border: string}
> = {
  error: {bg: '#2D1B1B', icon: '❌', border: COLORS.ERROR},
  success: {bg: '#1B2D1B', icon: '✅', border: COLORS.SUCCESS},
  info: {bg: '#1B1B2D', icon: 'ℹ️', border: COLORS.INFO},
  warning: {bg: '#2D2A1B', icon: '⚠️', border: COLORS.WARNING},
};

/**
 * Animated toast/snackbar component.
 *
 * Usage:
 * ```tsx
 * const toastRef = useRef<ToastRef>(null);
 * <Toast ref={toastRef} />
 * toastRef.current?.show({ message: 'Something went wrong', type: 'error' });
 * ```
 */
export const Toast = forwardRef<ToastRef>((_, ref) => {
  const [visible, setVisible] = useState(false);
  const [toastData, setToastData] = useState<ToastMessage>({
    message: '',
    type: 'info',
  });
  const translateY = useRef(new Animated.Value(-100)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const insets = useSafeAreaInsets();

  const hide = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -100,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => setVisible(false));
  }, [translateY, opacity]);

  const show = useCallback(
    (msg: ToastMessage) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      setToastData(msg);
      setVisible(true);

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 80,
          friction: 10,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();

      timerRef.current = setTimeout(hide, msg.duration ?? 3500);
    },
    [translateY, opacity, hide],
  );

  useImperativeHandle(ref, () => ({show, hide}));

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  if (!visible) return null;

  const config = TYPE_CONFIG[toastData.type ?? 'info'];

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: insets.top + SPACING.SM,
          backgroundColor: config.bg,
          borderColor: config.border,
          transform: [{translateY}],
          opacity,
        },
      ]}>
      <Text style={styles.icon}>{config.icon}</Text>
      <Text style={styles.message} numberOfLines={2}>
        {toastData.message}
      </Text>
      <TouchableOpacity onPress={hide} hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
        <Text style={styles.close}>✕</Text>
      </TouchableOpacity>
    </Animated.View>
  );
});

Toast.displayName = 'Toast';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: SPACING.MD,
    right: SPACING.MD,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.MD,
    paddingVertical: SPACING.SM + 2,
    borderRadius: RADIUS.MD,
    borderWidth: 1,
    gap: SPACING.SM,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  icon: {
    fontSize: 16,
  },
  message: {
    flex: 1,
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_PRIMARY,
    lineHeight: 18,
  },
  close: {
    fontSize: FONT_SIZES.SM,
    color: COLORS.TEXT_MUTED,
    fontWeight: '600',
  },
});

export default Toast;
