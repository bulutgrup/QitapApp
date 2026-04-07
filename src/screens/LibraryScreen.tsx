// src/screens/LibraryScreen.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, Image, ScrollView, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import AdBanner from '../components/AdBanner';
import { Book } from '../types';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

type Filter = 'all' | 'read' | 'toread';
const { width } = Dimensions.get('window');

export default function LibraryScreen() {
  const navigation = useNavigation<any>();
  const { books, updateBook, deleteBook } = useStore();
  const [filter, setFilter] = useState<Filter>('all');

  const filtered = filter === 'all' ? books : books.filter(b => b.status === filter);
  const recentBooks = books.slice(0, 6); // Son 6 kitap rafta gösterilecek

  const handleLongPress = (book: Book) => {
    Alert.alert(book.name, 'Ne yapmak istiyorsunuz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: book.status === 'toread' ? '✅ Okundu İşaretle' : '🕐 Okunacak İşaretle',
        onPress: () => updateBook(book.id, book.status === 'toread' ? 'read' : 'toread'),
      },
      {
        text: '🗑 Sil', style: 'destructive',
        onPress: () => Alert.alert('Kitabı Sil', `"${book.name}" silinecek. Emin misiniz?`, [
          { text: 'İptal', style: 'cancel' },
          { text: 'Sil', style: 'destructive', onPress: () => deleteBook(book.id) },
        ]),
      },
    ]);
  };

  const FILTERS: { key: Filter; label: string }[] = [
    { key: 'all', label: `Tümü (${books.length})` },
    { key: 'read', label: `Okundu (${books.filter(b => b.status === 'read').length})` },
    { key: 'toread', label: `Bekliyor (${books.filter(b => b.status === 'toread').length})` },
  ];

  const renderShelf = () => {
    if (books.length === 0) return null;
    return (
      <View style={styles.shelfSection}>
        <Text style={styles.shelfHeader}>Son Eklenenler</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelfScroll}>
          {recentBooks.map((b, index) => (
            <TouchableOpacity 
              key={b.id + index} 
              style={styles.shelfItem} 
              onPress={() => navigation.navigate('BookDetail', { book: b })}
              activeOpacity={0.8}
            >
              {b.cover_url ? (
                <Image source={{ uri: b.cover_url }} style={styles.shelfCover} />
              ) : (
                <View style={[styles.shelfCover, styles.placeholderCover]}>
                  <Text style={styles.placeholderLetter}>{b.name[0]}</Text>
                </View>
              )}
              {/* Ahşap raf efekti */}
              <View style={styles.shelfWood} />
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    );
  };

  const renderGridBook = ({ item }: { item: Book }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => navigation.navigate('BookDetail', { book: item })}
      onLongPress={() => handleLongPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.gridImageWrap}>
        {item.cover_url ? (
          <Image source={{ uri: item.cover_url }} style={styles.gridCover} />
        ) : (
          <View style={[styles.gridCover, styles.placeholderCover]}>
            <Text style={styles.placeholderLetter}>{item.name[0]}</Text>
          </View>
        )}
        <View style={styles.statusBadgeOverlay}>
          <View style={[item.status === 'read' ? globalStyles.badgeRead : globalStyles.badgeToRead, { paddingHorizontal: 6, paddingVertical: 2 }]}>
            <Text style={[item.status === 'read' ? globalStyles.badgeReadText : globalStyles.badgeToReadText, { fontSize: 9 }]}>
              {item.status === 'read' ? 'Okundu' : 'Bekliyor'}
            </Text>
          </View>
        </View>
      </View>
      
      <View style={styles.gridInfo}>
        <Text style={styles.gridBookName} numberOfLines={2}>{item.name}</Text>
        {item.author ? <Text style={[styles.gridPages, { color: colors.muted, marginBottom: 4 }]} numberOfLines={1}>{item.author}</Text> : null}
        <Text style={styles.gridPages}>{item.pages} sayfa</Text>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <View>
      {/* HEADER */}
      <View style={[globalStyles.pageHeader, { paddingBottom: 16 }]}>
        <Text style={globalStyles.h1}>Qitap</Text>
      </View>

      {renderShelf()}

      {/* FILTER */}
      <View style={styles.filterWrap}>
        <Text style={styles.filterTitle}>Tüm Kitaplar</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {FILTERS.map(f => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterBtn, filter === f.key && styles.filterBtnActive]}
              onPress={() => setFilter(f.key)}
            >
              <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={globalStyles.screen}>
      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={renderGridBook}
        numColumns={2}
        ListHeaderComponent={renderHeader}
        columnWrapperStyle={styles.rowWrapperStyle}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={globalStyles.emptyState}>
            <Text style={globalStyles.emptyIcon}>📚</Text>
            <Text style={globalStyles.emptyText}>
              {filter === 'all'
                ? 'Henüz kitap eklenmedi\n+ butonuna basarak ekleyebilirsin'
                : 'Bu filtrede kitap yok'}
            </Text>
          </View>
        }
        ListFooterComponent={<View style={{ marginTop: 24 }}><AdBanner /></View>}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Raf Stilleri
  shelfSection: {
    backgroundColor: '#1e293b', // Koyu lacivert arka plan, kitapların öne çıkması için
    paddingVertical: 20,
    marginBottom: 16,
  },
  shelfHeader: {
    color: '#cbd5e1',
    fontSize: 14,
    fontWeight: '600',
    paddingHorizontal: spacing.xl,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  shelfScroll: {
    paddingHorizontal: spacing.xl,
    gap: 16,
    paddingBottom: 10, // Rafın altındaki gölge için boşluk
  },
  shelfItem: {
    alignItems: 'center',
    width: 90,
  },
  shelfCover: {
    width: 80,
    height: 120,
    borderRadius: 4,
    backgroundColor: colors.surface2,
    zIndex: 2,
  },
  shelfWood: {
    width: '120%',
    height: 8,
    backgroundColor: '#8b5a2b',
    borderBottomLeftRadius: 4,
    borderBottomRightRadius: 4,
    marginTop: -2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 1,
  },
  // Kutu Grid Stilleri
  filterWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: 16,
  },
  filterTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
    marginRight: 16,
  },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 8,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  filterBtnActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  filterText: { fontSize: 12, fontWeight: '600', color: colors.muted },
  filterTextActive: { color: colors.white },
  
  rowWrapperStyle: {
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    marginBottom: 16,
  },
  gridItem: {
    width: (width - (spacing.xl * 2) - 16) / 2, // Ekran genişliğinden 2 kenar boşluğu ve ortadaki boşluk çıkarılıp 2'ye bölünür
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  gridImageWrap: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: colors.surface2,
    position: 'relative',
  },
  gridCover: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  placeholderCover: {
    backgroundColor: colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderLetter: {
    fontSize: 40,
    fontWeight: '700',
    color: colors.accent,
    opacity: 0.5,
  },
  statusBadgeOverlay: {
    position: 'absolute',
    top: 8,
    right: 8,
  },
  gridInfo: {
    padding: 12,
  },
  gridBookName: { 
    fontSize: 14, 
    fontWeight: '700', 
    color: colors.text, 
    marginBottom: 4,
    lineHeight: 18,
  },
  gridPages: { 
    fontSize: 12, 
    color: colors.muted,
  },
});
