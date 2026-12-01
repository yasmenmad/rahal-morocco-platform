import React, { useEffect, useState } from 'react';
import { get } from '../api';
import { useApp } from '../state';
import { Screen, Card, H, T } from '../ui';

type Member = { id: string; name: string; country: string; city: string; interests: string[]; languages: string; kind: string; bio: string };
type Team = { id: string; title: string; city: string; dates: string; joined: number; capacity: number; price_mad: number; host: string; desc: string };
export default function Crew() {
  const { city, t } = useApp(); const [m, setM] = useState<Member[]>([]); const [g, setG] = useState<Team[]>([]);
  useEffect(() => { get<Member[]>(`/content/member?city=${city}`).then(setM).catch(() => {}); get<Team[]>(`/content/team?city=${city}`).then(setG).catch(() => {}); }, [city]);
  return (
    <Screen>
      <H>Crew</H>
      {g.map(x => <Card key={x.id}><T bold>{x.title}</T><T mute>{x.dates} · {x.joined}/{x.capacity} · {x.price_mad} MAD</T><T>{x.desc}</T><T mute>{x.host}</T></Card>)}
      {m.map(x => <Card key={x.id}><T bold>{x.name} · {x.country}</T><T mute>{x.kind} · {x.languages} · {x.interests.join(', ')}</T><T>{x.bio}</T></Card>)}
      {!m.length && !g.length && <T mute>{t('No crews in this city yet.')}</T>}
    </Screen>
  );
}
