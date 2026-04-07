// src/screens/BookDetailScreen.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import { colors, spacing, radius, globalStyles } from '../utils/theme';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';
import { Book } from '../types';

export default function BookDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const book: Book = route.params?.book;
  const { updateBook, deleteBook } = useStore();
  const [status, setStatus] = useState<'read' | 'toread'>(book.status);

  const handleSave = async () => {
    await updateBook(book.id, status);
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert('Kitabı Sil', `"${book.name}" kalıcı olarak silinecek.`, [
      { text: 'İptal', style: 'cancel' },
      { text: 'Sil', style: 'destructive', onPress: async () => { await deleteBook(book.id); navigation.goBack(); } },
    ]);
  };

  return (
    <SafeAreaView style={[globalStyles.screen, { backgroundColor: colors.surface }]}>
      <ScrollView>
        {/* HEADER */}
        <View style={[globalStyles.pageHeader, globalStyles.row]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 18, color: colors.text }}>←</Text>
          </TouchableOpacity>
          <Text style={[globalStyles.h1, { flex: 1 }]} numberOfLines={2}>{book.name}</Text>
        </View>

        {/* BOOK CARD */}
        <View style={{ padding: spacing.xl }}>
          <View style={styles.bookCard}>
            <View style={styles.coverBig}>
              <Text style={{ fontSize: 48 }}>📖</Text>
            </View>
            <View style={{ gap: 12 }}>
              {[
                { label: 'Sayfa Sayısı', value: `${book.pages} sayfa` },
                { label: 'Eklenme', value: format(new Date(book.created_at), 'd MMMM yyyy', { locale: tr }) },
                ...(book.read_at ? [{ label: 'Okunma', value: format(new Date(book.read_at), 'd MMMM yyyy', { locale: tr }) }] : []),
              ].map(row => (
                <View key={row.label} style={[globalStyles.row, { justifyContent: 'space-between' }]}>
                  <Text style={globalStyles.muted}>{row.label}</Text>
                  <Text style={[globalStyles.body, { fontWeight: '500' }]}>{row.value}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* STATUS */}
          <Text style={[globalStyles.label, { marginTop: 20, marginBottom: 10 }]}>Durum Güncelle</Text>
          {(['read', 'toread'] as const).map(s => (
            <TouchableOpacity
              key={s}
              style={[styles.statusOption, status === s && styles.statusOptionActive]}
              onPress={() => setStatus(s)}
            >
              <Text style={{ fontSize: 20 }}>{s === 'read' ? '✅' : '🕐'}</Text>
              <Text style={[globalStyles.body, status === s && { fontWeight: '600', color: colors.accent }]}>
                {s === 'read' ? 'Okundu / Bitti' : 'Okunacak'}
              </Text>
            </TouchableOpacity>
          ))}

          {/* ACTIONS */}
          <View style={{ gap: 10, marginTop: 20 }}>
            <TouchableOpacity style={[globalStyles.btn, globalStyles.btnGold]} onPress={handleSave}>
              <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Kaydet</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[globalStyles.btn, globalStyles.btnDanger]} onPress={handleDelete}>
              <Text style={[globalStyles.btnText, globalStyles.btnDangerText]}>Kitabı Sil</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surface2,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  bookCard: {
    backgroundColor: colors.bg, borderRadius: radius.lg,
    padding: spacing.lg, gap: 16,
  },
  coverBig: {
    height: 110, backgroundColor: colors.accentLight, borderRadius: radius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  statusOption: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border,
    marginBottom: 8,
  },
  statusOptionActive: {
    borderColor: colors.accent, backgroundColor: colors.accentLight,
  },
});
