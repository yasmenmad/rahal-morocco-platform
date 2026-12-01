import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { get, City } from './api';

export type Lang = 'en' | 'fr' | 'ar';
type Ctx = { cities: City[]; city: string; setCity: (c: string) => void; alert: boolean; setAlert: (a: boolean) => void; lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string };
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function Provider({ children }: { children: React.ReactNode }) {
  const [cities, setCities] = useState<City[]>([]); const [city, setCity] = useState('marrakech');
  const [alert, setAlert] = useState(false); const [lang, setLang] = useState<Lang>('en'); const [dict, setDict] = useState<Record<string, string>>({});
  useEffect(() => { get<City[]>('/cities').then(setCities).catch(() => {}); }, []);
  useEffect(() => { if (lang === 'en') setDict({}); else get<Record<string, string>>(`/i18n/${lang}`).then(setDict).catch(() => {}); }, [lang]);
  const v = useMemo(() => ({ cities, city, setCity, alert, setAlert, lang, setLang, t: (s: string) => dict[s] ?? s }), [cities, city, alert, lang, dict]);
  return <C.Provider value={v}>{children}</C.Provider>;
}
