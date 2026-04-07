// src/screens/ProfileScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  Alert, ActivityIndicator, KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';
import { useStore } from '../store/useStore';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

export default function ProfileScreen() {
  const { profile, setProfile, stats, earnedAwards } = useStore();
  const [name, setName] = useState(profile?.name || '');
  const [genre, setGenre] = useState(profile?.favorite_genre || '');
  const [newPass, setNewPass] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setName(profile?.name || '');
    setGenre(profile?.favorite_genre || '');
  }, [profile]);

  const handleSave = async () => {
    if (!name.trim()) { Alert.alert('Hata', 'İsim zorunlu'); return; }
    setLoading(true);
    await supabase.from('profiles').update({ name: name.trim(), favorite_genre: genre.trim() }).eq('id', profile!.id);
    setProfile({ ...profile!, name: name.trim(), favorite_genre: genre.trim() });
    if (newPass && newPass.length >= 6) {
      const { error } = await supabase.auth.updateUser({ password: newPass });
      if (error) Alert.alert('Şifre Hatası', error.message);
      else setNewPass('');
    }
    setLoading(false);
    Alert.alert('Başarılı', 'Profil güncellendi.');
  };

  const handleLogout = () => {
    Alert.alert('Çıkış', 'Çıkış yapmak istiyor musunuz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  };

  const letter = profile?.name?.[0]?.toUpperCase() || '?';

  return (
    <SafeAreaView style={globalStyles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled">

          {/* HEADER */}
          <View style={[globalStyles.pageHeader, { alignItems: 'center', paddingBottom: 24 }]}>
            <View style={styles.avatar}>
              <Text style={styles.avatarLetter}>{letter}</Text>
            </View>
            <Text style={[globalStyles.h2, { marginTop: 12 }]}>{profile?.name}</Text>
            <Text style={[globalStyles.muted, { marginTop: 4 }]}>{profile?.email}</Text>
          </View>

          {/* STATS */}
          <View style={styles.statsRow}>
            {[
              { label: 'Kitap', value: stats.totalBooks, color: colors.accent, bg: colors.accentLight },
              { label: 'Sayfa', value: stats.totalPages, color: colors.green, bg: colors.greenLight },
              { label: 'Ödül', value: earnedAwards.length, color: colors.amber, bg: colors.amberLight },
            ].map(s => (
              <View key={s.label} style={[styles.statItem, { backgroundColor: s.bg }]}>
                <Text style={[styles.statNum, { color: s.color }]}>{s.value}</Text>
                <Text style={[styles.statLabel, { color: s.color }]}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* FORM */}
          <View style={[globalStyles.card, { gap: 14 }]}>
            <Text style={[globalStyles.h3, { marginBottom: 4 }]}>Kişisel Bilgiler</Text>
            <View>
              <Text style={globalStyles.label}>Ad Soyad</Text>
              <TextInput style={globalStyles.input} value={name} onChangeText={setName}
                placeholderTextColor={colors.muted} />
            </View>
            <View>
              <Text style={globalStyles.label}>E-posta</Text>
              <TextInput
                style={[globalStyles.input, { backgroundColor: colors.surface2, color: colors.muted }]}
                value={profile?.email} editable={false} />
            </View>
            <View>
              <Text style={globalStyles.label}>Favori Tür</Text>
              <TextInput style={globalStyles.input} value={genre} onChangeText={setGenre}
                placeholder="Roman, Bilim kurgu…" placeholderTextColor={colors.muted} />
            </View>
            <View>
              <Text style={globalStyles.label}>Yeni Şifre</Text>
              <TextInput style={globalStyles.input} value={newPass} onChangeText={setNewPass}
                secureTextEntry placeholder="Boş bırakın değiştirme" placeholderTextColor={colors.muted} />
            </View>
            <TouchableOpacity style={[globalStyles.btn, globalStyles.btnGold]} onPress={handleSave} disabled={loading}>
              {loading
                ? <ActivityIndicator color={colors.white} />
                : <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Değişiklikleri Kaydet</Text>
              }
            </TouchableOpacity>
          </View>

          <View style={{ paddingHorizontal: spacing.xl, paddingBottom: 32 }}>
            <TouchableOpacity style={[globalStyles.btn, globalStyles.btnDanger]} onPress={handleLogout}>
              <Text style={[globalStyles.btnText, globalStyles.btnDangerText]}>Çıkış Yap</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  avatar: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: colors.accentLight, alignItems: 'center' as const, justifyContent: 'center' as const,
  },
  avatarLetter: { fontSize: 30, fontWeight: '700', color: colors.accent },
  statsRow: {
    flexDirection: 'row' as const, gap: 10,
    paddingHorizontal: spacing.xl, marginBottom: 4, marginTop: 4,
  },
  statItem: {
    flex: 1, borderRadius: radius.lg, padding: 14, alignItems: 'center' as const,
  },
  statNum: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 11, fontWeight: '600', marginTop: 2 },
});
