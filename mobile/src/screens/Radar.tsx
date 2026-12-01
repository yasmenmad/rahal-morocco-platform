import React, { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';
import { get, City, Node, Place } from '../api';
type Live = { score: number | null; level?: string; simulated: boolean; disclaimer?: string; components: { name: string; value: number; source: string; note: string }[] };
import { useApp } from '../state';
import { Screen, Card, H, T, Chip, c } from '../ui';

export default function Radar() {
  const { cities, city, setCity, alert, setAlert, t } = useApp();
  const [data, setData] = useState<(City & { radarNodes: Node[] }) | null>(null); const [places, setPlaces] = useState<Place[]>([]); const [live, setLive] = useState<Live | null>(null);
  useEffect(() => {
    get<Live>(`/serenity/${city}`).then(setLive).catch(() => setLive(null));
    get<City & { radarNodes: Node[] }>(`/cities/${city}`).then(d => { setData(d); setPlaces([]);
      (['police', 'hospital', 'pharmacy'] as const).forEach(k => get<Place[]>(`/places?lat=${d.lat}&lon=${d.lon}&kind=${k}&radius=1500`).then(p => setPlaces(o => [...o, ...p.slice(0, 8)])).catch(() => {}));
    }).catch(() => {});
  }, [city]);
  const isLive = !!live && !live.simulated && live.score != null;
  const score = data ? (alert ? data.serenityAlert : isLive ? live!.score : data.serenitySafe) : 0;
  return (
    <Screen>
      <H>Radar</H>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>{cities.map(x => <Chip key={x.id} label={x.name} on={x.id === city} onPress={() => setCity(x.id)} />)}</ScrollView>
      <View style={{ flexDirection: 'row' }}><Chip label={t('Safe corridor')} on={!alert} onPress={() => setAlert(false)} /><Chip label={t('Active alert')} on={alert} onPress={() => setAlert(true)} /></View>
      {data && <>
        <Card><T mute>{data.subtitle} · {data.region}</T><T bold>{t('Serenity index')}: {score}</T><T mute>{alert || !isLive ? t('Simulated scenario. Not official data.') : `${live!.level} · ${t('live index from public data')}`}</T></Card>
        {isLive && !alert && <Card>{live!.components.map(x => <T key={x.name}>{x.name}: {x.value > 0 ? '+' : ''}{x.value} <T mute>({x.source}) {x.note}</T></T>)}<T mute>{live!.disclaimer}</T></Card>}
        <MapView key={city} style={{ height: 260, borderRadius: 18 }} region={{ latitude: data.lat, longitude: data.lon, latitudeDelta: 0.02, longitudeDelta: 0.02 }}>
          <UrlTile urlTemplate="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maximumZ={19} />
          {places.map(p => <Marker key={`${p.kind}${p.id}`} coordinate={{ latitude: p.lat, longitude: p.lon }} title={p.name} description={`${p.kind} · ${p.km} km`} pinColor={p.kind === 'police' ? c.emerald : p.kind === 'hospital' ? c.red : c.gold} />)}
        </MapView>
        <T mute>Map data © OpenStreetMap contributors</T>
        {data.radarNodes.map(n => <Card key={n.id}><T bold>{n.code} · {n.label}</T><T mute>{n.dist} · {n.status}</T></Card>)}
      </>}
    </Screen>
  );
}
