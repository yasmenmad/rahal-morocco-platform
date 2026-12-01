import { Platform } from 'react-native';
// Android emulator reaches your computer at 10.0.2.2. Set EXPO_PUBLIC_RAHAL_API to your deployed server in production.
export const BASE = process.env.EXPO_PUBLIC_RAHAL_API ?? (Platform.OS === 'android' ? 'http://10.0.2.2:8000' : 'http://localhost:8000');
export async function get<T>(path: string): Promise<T> {
  const r = await fetch(`${BASE}/api${path}`);
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.json();
}
export async function post<T = unknown>(path: string, body: unknown): Promise<T> {
  const r = await fetch(`${BASE}/api${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(`${path}: ${r.status}`);
  return r.status === 204 ? (undefined as T) : r.json();
}
export type City = { id: string; name: string; arabic: string; subtitle: string; region: string; lat: number; lon: number; serenitySafe: number; serenityAlert: number; passPrice: number; transitNote: string };
export type Node = { id: string; code: string; label: string; dist: string; status: string };
export type Place = { id: number; kind: string; name: string; lat: number; lon: number; km: number; phone?: string };
