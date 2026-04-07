// src/screens/AuthScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator, Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

export default function AuthScreen() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const doLogin = async () => {
    if (!email || !password) { Alert.alert('Hata', 'E-posta ve şifre gerekli'); return; }
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) Alert.alert('Giriş Hatası', error.message);
  };

  const doRegister = async () => {
    if (!name || !email || !password) { Alert.alert('Hata', 'Tüm alanları doldurun'); return; }
    if (password.length < 6) { Alert.alert('Hata', 'Şifre en az 6 karakter olmalı'); return; }
    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email, password, options: { data: { name } },
    });
    setLoading(false);
    if (error) Alert.alert('Kayıt Hatası', error.message);
    else Alert.alert('Başarılı', 'Hesabınız oluşturuldu! Giriş yapabilirsiniz.');
  };

  return (
    <SafeAreaView style={[globalStyles.screen, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* LOGO */}
          <View style={styles.logoWrap}>
            <Image 
              source={require('../assets/logo.jpg')} 
              style={{ width: 80, height: 80, borderRadius: 24, marginBottom: 16 }} 
            />
            <Text style={styles.title}>Qitap</Text>
            <Text style={styles.subtitle}>Okuma alışkanlığın için dijital rafın</Text>
          </View>

          {/* TAB */}
          <View style={styles.tabBar}>
            {(['login', 'register'] as const).map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
                onPress={() => setTab(t)}
              >
                <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
                  {t === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* FORM */}
          <View style={styles.form}>
            {tab === 'register' && (
              <View style={styles.formGroup}>
                <Text style={globalStyles.label}>Ad Soyad</Text>
                <TextInput style={globalStyles.input} placeholder="Ahmet Yılmaz"
                  placeholderTextColor={colors.muted} value={name} onChangeText={setName} />
              </View>
            )}
            <View style={styles.formGroup}>
              <Text style={globalStyles.label}>E-posta</Text>
              <TextInput style={globalStyles.input} placeholder="ornek@mail.com"
                placeholderTextColor={colors.muted} value={email} onChangeText={setEmail}
                keyboardType="email-address" autoCapitalize="none" />
            </View>
            <View style={styles.formGroup}>
              <Text style={globalStyles.label}>Şifre</Text>
              <TextInput style={globalStyles.input} placeholder="En az 6 karakter"
                placeholderTextColor={colors.muted} value={password}
                onChangeText={setPassword} secureTextEntry />
            </View>
            <TouchableOpacity
              style={[globalStyles.btn, globalStyles.btnGold, { marginTop: 8 }]}
              onPress={tab === 'login' ? doLogin : doRegister}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={colors.white} />
                : <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>
                    {tab === 'login' ? 'Giriş Yap' : 'Kayıt Ol'}
                  </Text>
              }
            </TouchableOpacity>

            <Text style={{ textAlign: 'center', marginTop: 24, color: colors.muted, fontSize: 12 }}>
              Powered by BulutGrup
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  logoCircle: {
    width: 72, height: 72, borderRadius: 20,
    backgroundColor: colors.accentLight,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
  },
  logoEmoji: { fontSize: 36 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginBottom: 6 },
  subtitle: { fontSize: 13, color: colors.muted, textAlign: 'center' },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface2,
    borderRadius: radius.md,
    padding: 4,
    marginBottom: 24,
  },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: radius.sm },
  tabBtnActive: { backgroundColor: colors.surface, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 4, elevation: 2 },
  tabText: { fontSize: 14, fontWeight: '500', color: colors.muted },
  tabTextActive: { color: colors.accent, fontWeight: '600' },
  form: { gap: 4 },
  formGroup: { marginBottom: 12 },
});
