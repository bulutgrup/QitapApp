// src/screens/HomeScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import AdBanner from '../components/AdBanner';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const { profile, stats, goals, earnedAwards } = useStore();
  const firstName = profile?.name?.split(' ')[0] || 'Okuyucu';

  const getGoalProgress = (goal: any) => {
    if (goal.type === 'pages') return Math.min(stats.totalPages, goal.target);
    if (goal.type === 'books') return Math.min(stats.totalBooks, goal.target);
    if (goal.type === 'daily_books') return Math.min(stats.maxDailyBooks, goal.target);
    return 0;
  };

  const activeGoal = goals.find(g => getGoalProgress(g) < g.target);

  return (
    <SafeAreaView style={globalStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Merhaba, {firstName} 👋</Text>
            <Text style={styles.subGreeting}>Bugün ne okuyorsun?</Text>
          </View>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarText}>{firstName[0]?.toUpperCase()}</Text>
          </View>
        </View>

        {/* ADD BOOK BUTTON */}
        <View style={{ paddingHorizontal: spacing.xl, marginBottom: 20 }}>
          <TouchableOpacity
            style={[globalStyles.btn, globalStyles.btnGold]}
            onPress={() => navigation.navigate('AddBook')}
          >
            <Text style={{ fontSize: 18, color: colors.white, fontWeight: '300' }}>+</Text>
            <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Yeni Kitap Ekle</Text>
          </TouchableOpacity>
        </View>

        {/* STATS */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.accentLight }]}>
            <Text style={[styles.statNum, { color: colors.accent }]}>{stats.totalBooks}</Text>
            <Text style={[styles.statLabel, { color: colors.accent }]}>Okunan Kitap</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.greenLight }]}>
            <Text style={[styles.statNum, { color: colors.green }]}>{stats.totalPages}</Text>
            <Text style={[styles.statLabel, { color: colors.green }]}>Okunan Sayfa</Text>
          </View>
        </View>

        {/* ACTIVE GOAL */}
        <Text style={globalStyles.sectionTitle}>Aktif Hedef</Text>
        {activeGoal ? (
          <View style={globalStyles.card}>
            <View style={[globalStyles.row, { marginBottom: 10 }]}>
              <Text style={styles.goalEmoji}>{activeGoal.emoji}</Text>
              <Text style={[globalStyles.h3, { flex: 1 }]}>{activeGoal.name}</Text>
              <View style={globalStyles.badgeToRead}>
                <Text style={globalStyles.badgeToReadText}>Devam</Text>
              </View>
            </View>
            <Text style={[globalStyles.muted, { marginBottom: 12 }]}>{activeGoal.description}</Text>
            <View style={styles.progressBg}>
              <View style={[styles.progressFill, {
                width: `${Math.min(100, Math.round((getGoalProgress(activeGoal) / activeGoal.target) * 100))}%`
              }]} />
            </View>
            <View style={[globalStyles.row, { marginTop: 8, justifyContent: 'space-between' }]}>
              <Text style={globalStyles.muted}>{getGoalProgress(activeGoal)} / {activeGoal.target}</Text>
              <Text style={[globalStyles.muted, { color: colors.accent, fontWeight: '600' }]}>
                {Math.min(100, Math.round((getGoalProgress(activeGoal) / activeGoal.target) * 100))}%
              </Text>
            </View>
          </View>
        ) : (
          <View style={[globalStyles.card, { alignItems: 'center', paddingVertical: 20 }]}>
            <Text style={{ fontSize: 28, marginBottom: 8 }}>🎉</Text>
            <Text style={globalStyles.muted}>Tüm hedefler tamamlandı!</Text>
          </View>
        )}

        {/* AWARDS */}
        <Text style={globalStyles.sectionTitle}>Kazanılan Ödüller</Text>
        {earnedAwards.length === 0 ? (
          <View style={globalStyles.emptyState}>
            <Text style={globalStyles.emptyIcon}>🏅</Text>
            <Text style={globalStyles.emptyText}>Henüz ödül kazanılmadı{'\n'}Okumaya devam et!</Text>
          </View>
        ) : (
          earnedAwards.map(award => (
            <View key={award.id} style={[globalStyles.card, globalStyles.row, { gap: 14 }]}>
              <View style={styles.awardIconWrap}>
                <Text style={{ fontSize: 22 }}>{award.goal?.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[globalStyles.h3, { color: colors.accent }]}>{award.goal?.award_name}</Text>
                <Text style={globalStyles.muted}>
                  {new Date(award.earned_at).toLocaleDateString('tr-TR')} kazanıldı
                </Text>
              </View>
              <TouchableOpacity
                style={[styles.shareBtn]}
                onPress={() => navigation.navigate('Share', { award })}
              >
                <Text style={styles.shareBtnText}>Paylaş</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <AdBanner />
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.lg,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 20,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: colors.text },
  subGreeting: { fontSize: 13, color: colors.muted, marginTop: 3 },
  avatarSmall: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: colors.accent },
  statsRow: {
    flexDirection: 'row', gap: 12,
    paddingHorizontal: spacing.xl, marginBottom: 4,
  },
  statCard: {
    flex: 1, borderRadius: radius.lg, padding: spacing.lg, alignItems: 'center',
  },
  statNum: { fontSize: 34, fontWeight: '700', lineHeight: 40 },
  statLabel: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.8, marginTop: 4 },
  progressBg: {
    backgroundColor: colors.surface2, borderRadius: 20, height: 6, overflow: 'hidden',
  },
  progressFill: {
    height: 6, backgroundColor: colors.accent, borderRadius: 20,
  },
  goalEmoji: { fontSize: 22, marginRight: 10 },
  awardIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: colors.accentLight, alignItems: 'center', justifyContent: 'center',
  },
  shareBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: radius.sm, borderWidth: 1, borderColor: colors.accent,
  },
  shareBtnText: { fontSize: 12, fontWeight: '600', color: colors.accent },
});
