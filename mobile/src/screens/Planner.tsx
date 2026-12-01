import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { get } from '../api';
import { useApp } from '../state';
import { Screen, Card, H, T, Btn, c } from '../ui';

type Plan = { short: boolean; min_cost_mad: number; spent_mad: number; left_mad: number; per_day_mad: number; eur: number; usd: number; tier: string; stay: string; food: string; transport: string; breakdown: Record<string, number>; days_plan: { day: number; activities: string[]; total_mad: number }[] };
export default function Planner() {
  const { city, t } = useApp(); const [b, setB] = useState('4000'); const [d, setD] = useState('3'); const [n, setN] = useState('2'); const [p, setP] = useState<Plan | null>(null);
  const run = () => get<Plan>(`/plan?city=${city}&budget=${+b || 0}&days=${+d || 1}&travelers=${+n || 1}`).then(setP).catch(() => {});
  const f = (label: string, v: string, set: (s: string) => void) => <Card><T mute>{t(label)}</T><TextInput value={v} onChangeText={set} keyboardType="numeric" style={{ fontSize: 18, fontWeight: '700', color: c.ink }} /></Card>;
  return (
    <Screen>
      <H>Planner</H>{f('Budget (MAD)', b, setB)}{f('Days', d, setD)}{f('Travellers', n, setN)}
      <Btn label={t('Build my plan')} onPress={run} />
      {p && (p.short ? <Card><T bold>{t('Budget too low')}</T><T mute>≥ {p.min_cost_mad} MAD</T></Card> : <>
        <Card><T bold>{p.tier}</T><T mute>{p.stay} · {p.food} · {p.transport}</T><T>{p.spent_mad} MAD · {p.left_mad} left · ≈ €{p.eur} / ${p.usd}</T></Card>
        <Card>{Object.entries(p.breakdown).map(([k, v]) => <T key={k}>{k}: {v} MAD</T>)}</Card>
        {p.days_plan.map(x => <Card key={x.day}><T bold>{t('Day')} {x.day} · {x.total_mad} MAD</T><T mute>{x.activities.join(', ') || '-'}</T></Card>)}
      </>)}
    </Screen>
  );
}
