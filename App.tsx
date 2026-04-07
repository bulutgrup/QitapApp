// App.tsx
import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StatusBar, Alert } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Session } from '@supabase/supabase-js';
import { supabase } from './src/services/supabase';
import { useStore } from './src/store/useStore';
import AppNavigator from './src/navigation/AppNavigator';
import AuthScreen from './src/screens/AuthScreen';
import { colors } from './src/utils/theme';
import mobileAds from 'react-native-google-mobile-ads';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const { setProfile, fetchBooks, fetchGoals, fetchEarnedAwards } = useStore();

  useEffect(() => {
    mobileAds().initialize();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadUserData(session.user.id);
      else setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) loadUserData(session.user.id);
      else { setProfile(null); setLoading(false); }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadUserData = async (userId: string) => {
    setLoading(true);
    let { data: profile, error } = await supabase
      .from('profiles').select('*').eq('id', userId).single();

    let finalErrorMessage = '';

    if (error) {
      if (error.code === 'PGRST116') {
        const { data: { session: currentSession } } = await supabase.auth.getSession();
        const email = currentSession?.user.email || '';
        const name = currentSession?.user.user_metadata?.name || email.split('@')[0] || 'Kullanıcı';
        
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({ id: userId, email, name, is_root: true })
          .select('*')
          .single();
          
        if (insertError) {
          finalErrorMessage = `Oluşturma Hatası: ${insertError.message || JSON.stringify(insertError)}`;
        } else if (newProfile) {
          profile = newProfile;
          Alert.alert('Bilgi', 'Eksik profiliniz otomatik oluşturuldu!');
        }
      } else {
        finalErrorMessage = `Profil Hatası: ${error.message || JSON.stringify(error)}`;
      }
    }

    if (profile) {
      setProfile(profile);
      await Promise.all([fetchBooks(), fetchGoals(), fetchEarnedAwards()]);
    } else {
      Alert.alert('Hata', finalErrorMessage ? finalErrorMessage : 'Profil oluşturulamadı. Çıkış yapıp tekrar girin.');
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <StatusBar barStyle="dark-content" backgroundColor={colors.bg} />
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor={colors.surface} />
      {session ? <AppNavigator /> : <AuthScreen />}
    </SafeAreaProvider>
  );
}
