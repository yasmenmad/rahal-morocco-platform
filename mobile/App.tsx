import React, { useEffect } from 'react';
import { Platform, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Provider, useApp } from './src/state';
import { post } from './src/api';
import { c, Chip } from './src/ui';
import Radar from './src/screens/Radar';
import Planner from './src/screens/Planner';
import Targa from './src/screens/Targa';
import Crew from './src/screens/Crew';
import Sos from './src/screens/Sos';

const Tab = createBottomTabNavigator();
Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false }) });

async function registerPush(city: string) {
  if (!Device.isDevice) return;
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') return;
  const token = (await Notifications.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId })).data;
  await post('/push/register', { token, sid: token.slice(-12), city }).catch(() => {});
}

function Shell() {
  const { lang, setLang, city, t } = useApp();
  useEffect(() => { registerPush(city); }, [city]);
  return (
    <View style={{ flex: 1, direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', paddingTop: Platform.OS === 'ios' ? 54 : 32, backgroundColor: c.bg }}>
        {(['en', 'fr', 'ar'] as const).map(l => <Chip key={l} label={l.toUpperCase()} on={lang === l} onPress={() => setLang(l)} />)}
      </View>
      <NavigationContainer>
        <Tab.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: c.terracotta }}>
          <Tab.Screen name="Radar" component={Radar} options={{ title: t('Radar') }} />
          <Tab.Screen name="Planner" component={Planner} options={{ title: t('Planner') }} />
          <Tab.Screen name="TARGA" component={Targa} />
          <Tab.Screen name="Crew" component={Crew} options={{ title: t('Crew') }} />
          <Tab.Screen name="SOS" component={Sos} options={{ tabBarActiveTintColor: c.red }} />
        </Tab.Navigator>
      </NavigationContainer>
    </View>
  );
}

export default function App() { return <Provider><StatusBar style="dark" /><Shell /></Provider>; }
