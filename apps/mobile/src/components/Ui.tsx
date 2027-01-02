import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export const colors = {
  ink: '#14283D',
  muted: '#5D7083',
  blue: '#1167B1',
  pale: '#EAF4FC',
  surface: '#FFFFFF',
  background: '#F5F8FB',
  red: '#C8323E',
  border: '#DDE6ED',
};

export function Card({ children }: { children: ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function Action({
  title,
  onPress,
  disabled,
  danger,
  secondary,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  danger?: boolean;
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={[styles.action, danger && styles.danger, secondary && styles.secondary, disabled && styles.disabled]}
    >
      <Text style={[styles.actionText, secondary && styles.secondaryText]}>{title}</Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, gap: 14, paddingBottom: 48 },
  heading: { color: colors.ink, fontSize: 28, fontWeight: '800' },
  subheading: { color: colors.ink, fontSize: 18, fontWeight: '700' },
  body: { color: colors.muted, fontSize: 15, lineHeight: 21 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 16, gap: 10 },
  action: { backgroundColor: colors.blue, borderRadius: 12, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  danger: { backgroundColor: colors.red },
  secondary: { backgroundColor: colors.pale },
  disabled: { opacity: 0.45 },
  actionText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  secondaryText: { color: colors.blue },
  input: { borderWidth: 1, borderColor: colors.border, borderRadius: 12, padding: 14, fontSize: 16, color: colors.ink, backgroundColor: '#FFFFFF' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  testBanner: { backgroundColor: '#FFF2D8', borderRadius: 10, padding: 10, color: '#654500', fontSize: 13 },
});
