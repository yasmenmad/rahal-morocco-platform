import React from 'react';
import { Pressable, StyleSheet, Text, View, ScrollView, ViewStyle } from 'react-native';
import { useApp } from './state';

export const c = { bg: '#F7F5F0', ink: '#11161D', terracotta: '#B84A27', emerald: '#0F766E', gold: '#C59B27', red: '#EF4444', card: '#FFFFFF', line: '#E7E2D8', mute: '#78716C' };
export const Screen = ({ children }: { children: React.ReactNode }) => <ScrollView style={{ backgroundColor: c.bg }} contentContainerStyle={{ padding: 16, gap: 12 }}>{children}</ScrollView>;
export const Card = ({ children, style }: { children: React.ReactNode; style?: ViewStyle }) => <View style={[s.card, style]}>{children}</View>;
export const H = ({ children }: { children: string }) => { const { t } = useApp(); return <Text style={s.h}>{t(children)}</Text>; };
export const T = ({ children, mute, bold }: { children: React.ReactNode; mute?: boolean; bold?: boolean }) => <Text style={{ color: mute ? c.mute : c.ink, fontSize: 14, fontWeight: bold ? '700' : '400' }}>{children}</Text>;
export const Btn = ({ label, onPress, tone = c.terracotta }: { label: string; onPress: () => void; tone?: string }) => <Pressable onPress={onPress} style={[s.btn, { backgroundColor: tone }]}><Text style={{ color: '#fff', fontWeight: '700' }}>{label}</Text></Pressable>;
export const Chip = ({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) => <Pressable onPress={onPress} style={[s.chip, on && { backgroundColor: c.terracotta, borderColor: c.terracotta }]}><Text style={{ color: on ? '#fff' : c.ink, fontWeight: '600', fontSize: 13 }}>{label}</Text></Pressable>;
const s = StyleSheet.create({
  card: { backgroundColor: c.card, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: c.line, gap: 6 },
  h: { fontSize: 22, fontWeight: '800', color: c.ink }, btn: { paddingVertical: 12, borderRadius: 12, alignItems: 'center', paddingHorizontal: 16 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 99, borderWidth: 1, borderColor: c.line, backgroundColor: '#fff', marginRight: 8 },
});
