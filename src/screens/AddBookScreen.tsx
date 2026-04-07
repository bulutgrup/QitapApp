// src/screens/AddBookScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

export default function AddBookScreen() {
  const navigation = useNavigation<any>();
  const { addBook } = useStore();
  const [name, setName] = useState('');
  const [author, setAuthor] = useState('');
  const [pages, setPages] = useState('');
  const [status, setStatus] = useState<'read' | 'toread'>('toread');
  const [loading, setLoading] = useState(false);

  const handleAdd = async () => {
    if (!name.trim()) { Alert.alert('Hata', 'Kitap adı gerekli'); return; }
    setLoading(true);
    await addBook(name.trim(), author.trim(), parseInt(pages) || 0, status);
    setLoading(false);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={[globalStyles.screen, { backgroundColor: colors.surface }]}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView keyboardShouldPersistTaps="handled">

          {/* HEADER */}
          <View style={[globalStyles.pageHeader, globalStyles.row]}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={styles.backArrow}>←</Text>
            </TouchableOpacity>
            <Text style={globalStyles.h1}>Kitap Ekle</Text>
          </View>

          <View style={{ padding: spacing.xl, gap: 16 }}>
            <View>
              <Text style={globalStyles.label}>Kitap Adı *</Text>
              <TextInput
                style={globalStyles.input}
                placeholder="Örn: Suç ve Ceza"
                placeholderTextColor={colors.muted}
                value={name}
                onChangeText={setName}
                autoFocus
              />
            </View>
            <View>
              <Text style={globalStyles.label}>Yazar Adı (İsteğe bağlı)</Text>
              <TextInput
                style={globalStyles.input}
                placeholder="Örn: Dostoyevski"
                placeholderTextColor={colors.muted}
                value={author}
                onChangeText={setAuthor}
              />
            </View>
            <View>
              <Text style={globalStyles.label}>Sayfa Sayısı</Text>
              <TextInput
                style={globalStyles.input}
                placeholder="320"
                placeholderTextColor={colors.muted}
                value={pages}
                onChangeText={setPages}
                keyboardType="numeric"
              />
            </View>
            <View>
              <Text style={globalStyles.label}>Durum</Text>
              <View style={{ gap: 10 }}>
                {(['toread', 'read'] as const).map(s => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.statusOption, status === s && styles.statusOptionActive]}
                    onPress={() => setStatus(s)}
                  >
                    <View style={[styles.radio, status === s && styles.radioActive]}>
                      {status === s && <View style={styles.radioDot} />}
                    </View>
                    <Text style={{ fontSize: 18, marginRight: 4 }}>
                      {s === 'read' ? '✅' : '🕐'}
                    </Text>
                    <Text style={[globalStyles.body, status === s && { fontWeight: '600', color: colors.accent }]}>
                      {s === 'read' ? 'Okundu / Tamamlandı' : 'Okunacak'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[globalStyles.btn, globalStyles.btnGold, { marginTop: 8 }]}
              onPress={handleAdd}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={colors.white} />
                : <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Kitabı Ekle</Text>
              }
            </TouchableOpacity>
            <TouchableOpacity
              style={[globalStyles.btn, globalStyles.btnOutline]}
              onPress={() => navigation.goBack()}
            >
              <Text style={[globalStyles.btnText, globalStyles.btnOutlineText]}>İptal</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surface2,
    alignItems: 'center' as const, justifyContent: 'center' as const, marginRight: 12,
  },
  backArrow: { fontSize: 18, color: colors.text },
  statusOption: {
    flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10,
    padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  statusOptionActive: {
    borderColor: colors.accent, backgroundColor: colors.accentLight,
  },
  radio: {
    width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: colors.border,
    alignItems: 'center' as const, justifyContent: 'center' as const,
  },
  radioActive: { borderColor: colors.accent },
  radioDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
});
