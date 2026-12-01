import React, { useEffect, useState } from 'react';
import { Image } from 'react-native';
import { BASE, get } from '../api';
import { useApp } from '../state';
import { Screen, Card, H, T } from '../ui';

type Item = { id: string; title: string; city: string; category: string; badge: string; priceMad: number; rating: number; verified: boolean; image: string; desc: string };
export default function Targa() {
  const { t } = useApp(); const [items, setItems] = useState<Item[]>([]);
  useEffect(() => { get<Item[]>('/content/targa').then(setItems).catch(() => {}); }, []);
  return (
    <Screen>
      <H>TARGA</H><T mute>{t('Verified listings at fair prices, zero commission.')}</T>
      {items.map(i => <Card key={i.id}>
        <Image source={{ uri: BASE + i.image }} style={{ height: 160, borderRadius: 12 }} />
        <T bold>{i.title}</T><T mute>{i.city} · {i.badge}{i.verified ? ' · ✓' : ''}</T><T>{i.desc}</T><T bold>{i.priceMad} MAD · {i.rating}/5</T>
      </Card>)}
    </Screen>
  );
}
