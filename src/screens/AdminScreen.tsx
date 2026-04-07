// src/screens/AdminScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ScrollView, TextInput,
  Alert, ActivityIndicator, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '../services/supabase';
import { useStore } from '../store/useStore';
import { Goal, Profile, Book } from '../types';
import { colors, spacing, radius, globalStyles } from '../utils/theme';
import Modal from 'react-native-modal';

type AdminTab = 'members' | 'books' | 'goals' | 'awards';

export default function AdminScreen() {
  const { goals, addGoal, updateGoal, deleteGoal } = useStore();
  const [activeTab, setActiveTab] = useState<AdminTab>('members');
  const [members, setMembers] = useState<Profile[]>([]);
  const [allBooks, setAllBooks] = useState<any[]>([]);
  const [allAwards, setAllAwards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const [goalModalVisible, setGoalModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [gName, setGName] = useState('');
  const [gDesc, setGDesc] = useState('');
  const [gType, setGType] = useState<'pages' | 'books' | 'daily_books'>('pages');
  const [gTarget, setGTarget] = useState('');
  const [gEmoji, setGEmoji] = useState('🎯');
  const [gAward, setGAward] = useState('');

  useEffect(() => { fetchAll(); }, []);

  const fetchAll = async () => {
    setLoading(true);
    const [{ data: p }, { data: b }, { data: a }] = await Promise.all([
      supabase.from('profiles').select('*').eq('is_root', false),
      supabase.from('books').select('*, profile:profiles(name,email)'),
      supabase.from('earned_awards').select('*, profile:profiles(name), goal:goals(name,emoji,award_name)'),
    ]);
    setMembers((p || []) as Profile[]);
    setAllBooks(b || []);
    setAllAwards(a || []);
    setLoading(false);
  };

  const openGoalModal = (goal?: Goal) => {
    if (goal) {
      setEditingGoal(goal); setGName(goal.name); setGDesc(goal.description);
      setGType(goal.type); setGTarget(String(goal.target)); setGEmoji(goal.emoji); setGAward(goal.award_name);
    } else {
      setEditingGoal(null); setGName(''); setGDesc(''); setGType('pages');
      setGTarget(''); setGEmoji('🎯'); setGAward('');
    }
    setGoalModalVisible(true);
  };

  const handleSaveGoal = async () => {
    if (!gName || !gTarget || !gAward) { Alert.alert('Hata', 'Tüm alanları doldurun'); return; }
    const data = { name: gName, description: gDesc, type: gType, target: parseInt(gTarget), emoji: gEmoji, award_name: gAward };
    if (editingGoal) await updateGoal(editingGoal.id, data);
    else await addGoal(data);
    setGoalModalVisible(false);
  };

  const tabs: { key: AdminTab; label: string; count: number }[] = [
    { key: 'members', label: 'Üyeler', count: members.length },
    { key: 'books', label: 'Kitaplar', count: allBooks.length },
    { key: 'goals', label: 'Hedefler', count: goals.length },
    { key: 'awards', label: 'Ödüller', count: allAwards.length },
  ];

  return (
    <SafeAreaView style={globalStyles.screen}>
      <View style={globalStyles.pageHeader}>
        <Text style={globalStyles.h1}>Yönetim Paneli</Text>
        <Text style={[globalStyles.muted, { marginTop: 4 }]}>Root Admin · Tam Yetki</Text>
      </View>

      {/* TABS */}
      <View style={styles.tabBar}>
        {tabs.map(t => (
          <TouchableOpacity key={t.key} style={[styles.tabBtn, activeTab === t.key && styles.tabBtnActive]}
            onPress={() => setActiveTab(t.key)}>
            <Text style={[styles.tabText, activeTab === t.key && styles.tabTextActive]}>{t.label}</Text>
            {t.count > 0 && (
              <View style={[styles.tabBadge, activeTab === t.key && { backgroundColor: colors.accent }]}>
                <Text style={[styles.tabBadgeText, activeTab === t.key && { color: colors.white }]}>{t.count}</Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView>
        {loading && <ActivityIndicator color={colors.accent} style={{ marginTop: 40 }} />}

        {/* MEMBERS */}
        {activeTab === 'members' && members.map(m => (
          <View key={m.id} style={[globalStyles.card, globalStyles.row, { gap: 12 }]}>
            <View style={styles.miniAvatar}>
              <Text style={styles.miniAvatarText}>{m.name[0]?.toUpperCase()}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={globalStyles.body}>{m.name}</Text>
              <Text style={globalStyles.muted}>{m.email}</Text>
            </View>
            <Text style={globalStyles.muted}>{new Date(m.created_at).toLocaleDateString('tr-TR')}</Text>
          </View>
        ))}

        {/* BOOKS */}
        {activeTab === 'books' && allBooks.map((b: any) => (
          <View key={b.id} style={[globalStyles.card]}>
            <View style={[globalStyles.row, { justifyContent: 'space-between', marginBottom: 4 }]}>
              <Text style={[globalStyles.body, { fontWeight: '600', flex: 1 }]} numberOfLines={1}>{b.name}</Text>
              <View style={b.status === 'read' ? globalStyles.badgeRead : globalStyles.badgeToRead}>
                <Text style={b.status === 'read' ? globalStyles.badgeReadText : globalStyles.badgeToReadText}>
                  {b.status === 'read' ? 'Okundu' : 'Okunacak'}
                </Text>
              </View>
            </View>
            <Text style={globalStyles.muted}>{b.profile?.name} · {b.pages} sayfa</Text>
          </View>
        ))}

        {/* GOALS */}
        {activeTab === 'goals' && (
          <View>
            <View style={{ paddingHorizontal: spacing.xl, paddingTop: spacing.md, marginBottom: 4 }}>
              <TouchableOpacity style={[globalStyles.btn, globalStyles.btnGold]} onPress={() => openGoalModal()}>
                <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>+ Yeni Hedef Ekle</Text>
              </TouchableOpacity>
            </View>
            {goals.map(g => (
              <View key={g.id} style={globalStyles.card}>
                <View style={[globalStyles.row, { marginBottom: 6 }]}>
                  <Text style={{ fontSize: 20, marginRight: 10 }}>{g.emoji}</Text>
                  <Text style={[globalStyles.h3, { flex: 1 }]}>{g.name}</Text>
                </View>
                <Text style={[globalStyles.muted, { marginBottom: 10 }]}>{g.description}</Text>
                <View style={[globalStyles.row, { gap: 6 }]}>
                  <View style={styles.goalMeta}>
                    <Text style={styles.goalMetaText}>Hedef: {g.target}</Text>
                  </View>
                  <View style={styles.goalMeta}>
                    <Text style={styles.goalMetaText}>{g.type}</Text>
                  </View>
                  <View style={{ flex: 1 }} />
                  <TouchableOpacity
                    style={[globalStyles.btn, globalStyles.btnOutline, { paddingHorizontal: 14, paddingVertical: 8 }]}
                    onPress={() => openGoalModal(g)}>
                    <Text style={[globalStyles.btnText, globalStyles.btnOutlineText, { fontSize: 12 }]}>Düzelt</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[globalStyles.btn, globalStyles.btnDanger, { paddingHorizontal: 14, paddingVertical: 8 }]}
                    onPress={() => Alert.alert('Sil', `"${g.name}" silinsin?`, [
                      { text: 'İptal', style: 'cancel' },
                      { text: 'Sil', style: 'destructive', onPress: () => deleteGoal(g.id) },
                    ])}>
                    <Text style={[globalStyles.btnText, globalStyles.btnDangerText, { fontSize: 12 }]}>Sil</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* AWARDS */}
        {activeTab === 'awards' && (allAwards.length === 0
          ? <View style={globalStyles.emptyState}><Text style={globalStyles.emptyText}>Henüz kazanılan ödül yok</Text></View>
          : allAwards.map((a: any) => (
            <View key={a.id} style={[globalStyles.card, globalStyles.row, { gap: 12 }]}>
              <Text style={{ fontSize: 24 }}>{a.goal?.emoji}</Text>
              <View style={{ flex: 1 }}>
                <Text style={[globalStyles.body, { fontWeight: '600' }]}>{a.goal?.award_name}</Text>
                <Text style={globalStyles.muted}>{a.profile?.name} · {new Date(a.earned_at).toLocaleDateString('tr-TR')}</Text>
              </View>
            </View>
          ))
        )}

        <View style={{ height: 32 }} />
      </ScrollView>

      {/* GOAL MODAL */}
      <Modal isVisible={goalModalVisible} onBackdropPress={() => setGoalModalVisible(false)}
        style={{ justifyContent: 'flex-end', margin: 0 }}>
        <View style={styles.modal}>
          <Text style={[globalStyles.h2, { marginBottom: 20 }]}>
            {editingGoal ? 'Hedef Düzelt' : 'Yeni Hedef'}
          </Text>
          <ScrollView keyboardShouldPersistTaps="handled">
            {[
              { label: 'Hedef Adı *', val: gName, set: setGName, placeholder: '100 Sayfa Oku' },
              { label: 'Açıklama', val: gDesc, set: setGDesc, placeholder: 'Toplamda 100 sayfa oku' },
              { label: 'Hedef Değer *', val: gTarget, set: setGTarget, placeholder: '100', numeric: true },
              { label: 'Ödül Simgesi', val: gEmoji, set: setGEmoji, placeholder: '🎯' },
              { label: 'Ödül Adı *', val: gAward, set: setGAward, placeholder: 'Sayfa Canavarı' },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 12 }}>
                <Text style={globalStyles.label}>{f.label}</Text>
                <TextInput style={globalStyles.input} value={f.val} onChangeText={f.set}
                  placeholder={f.placeholder} placeholderTextColor={colors.muted}
                  keyboardType={(f as any).numeric ? 'numeric' : 'default'} />
              </View>
            ))}
            <View style={{ marginBottom: 14 }}>
              <Text style={[globalStyles.label, { marginBottom: 10 }]}>Tür *</Text>
              {([
                { key: 'pages', label: '📄 Toplam Sayfa Sayısı' },
                { key: 'books', label: '📚 Toplam Kitap Sayısı' },
                { key: 'daily_books', label: '⚡ Günde Kitap Sayısı' },
              ] as const).map(t => (
                <TouchableOpacity key={t.key}
                  style={[styles.typeBtn, gType === t.key && styles.typeBtnActive]}
                  onPress={() => setGType(t.key)}>
                  <Text style={[globalStyles.body, gType === t.key && { color: colors.accent, fontWeight: '600' }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity style={[globalStyles.btn, globalStyles.btnOutline, { flex: 1 }]}
                onPress={() => setGoalModalVisible(false)}>
                <Text style={[globalStyles.btnText, globalStyles.btnOutlineText]}>İptal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[globalStyles.btn, globalStyles.btnGold, { flex: 1 }]} onPress={handleSaveGoal}>
                <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Kaydet</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row', backgroundColor: colors.surface,
    borderBottomWidth: 1, borderBottomColor: colors.border,
    paddingHorizontal: spacing.xl,
  },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 13, paddingHorizontal: 4,
    marginRight: 20, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -1,
  },
  tabBtnActive: { borderBottomColor: colors.accent },
  tabText: { fontSize: 13, fontWeight: '500', color: colors.muted },
  tabTextActive: { color: colors.accent, fontWeight: '600' },
  tabBadge: {
    backgroundColor: colors.surface2, paddingHorizontal: 7, paddingVertical: 2,
    borderRadius: radius.full,
  },
  tabBadgeText: { fontSize: 11, fontWeight: '600', color: colors.muted },
  miniAvatar: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center',
  },
  miniAvatarText: { fontSize: 16, fontWeight: '700', color: colors.accent },
  goalMeta: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.full,
    backgroundColor: colors.surface2,
  },
  goalMetaText: { fontSize: 11, color: colors.muted, fontWeight: '500' },
  modal: {
    backgroundColor: colors.surface, borderRadius: 20, padding: 24, paddingBottom: 40, maxHeight: '85%',
  },
  typeBtn: {
    padding: 12, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginBottom: 8,
  },
  typeBtnActive: { borderColor: colors.accent, backgroundColor: colors.accentLight },
});
