import React, { useEffect, useState } from 'react';
import { Linking, TextInput } from 'react-native';
import { get, post } from '../api';
import { useApp } from '../state';
import { Screen, Card, H, T, Btn, c } from '../ui';

type Num = { name: string; number: string; note: string };
export default function Sos() {
  const { city, t } = useApp(); const [nums, setNums] = useState<Num[]>([]); const [q, setQ] = useState(''); const [ar, setAr] = useState(''); const [loc, setLoc] = useState(''); const [note, setNote] = useState(''); const [ok, setOk] = useState(false);
  useEffect(() => { get<Num[]>('/emergency').then(setNums).catch(() => {}); }, []);
  const tr = () => post<{ text: string }>('/translate', { text: q, target: 'ar' }).then(r => setAr(r.text)).catch(() => setAr('Translation unavailable'));
  const send = () => post('/reports', { city, level: 'caution', location: loc, note }).then(() => { setOk(true); setLoc(''); setNote(''); }).catch(() => {});
  return (
    <Screen>
      <H>SOS</H>
      {nums.map(n => <Card key={n.number}><T bold>{n.name}</T><T mute>{n.note}</T><Btn tone={c.red} label={`${t('Call')} ${n.number}`} onPress={() => Linking.openURL(`tel:${n.number}`)} /></Card>)}
      <Card><T bold>{t('Say it in Arabic')}</T><TextInput placeholder="I need a doctor" value={q} onChangeText={setQ} style={{ fontSize: 16 }} /><Btn label={t('Translate')} onPress={tr} />{!!ar && <T bold>{ar}</T>}</Card>
      <Card><T bold>{t('Report a street')}</T><TextInput placeholder={t('Alley, gate or landmark')} value={loc} onChangeText={setLoc} /><TextInput placeholder={t('What did you see?')} value={note} onChangeText={setNote} multiline /><Btn label={t('Submit')} onPress={send} />{ok && <T mute>{t('Thank you. Your report will be reviewed.')}</T>}</Card>
    </Screen>
  );
}
