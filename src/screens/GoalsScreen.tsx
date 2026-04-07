// src/screens/GoalsScreen.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useStore } from '../store/useStore';
import AdBanner from '../components/AdBanner';
import { colors, spacing, radius, globalStyles } from '../utils/theme';
import { format } from 'date-fns';
import { tr } from 'date-fns/locale';

export default function GoalsScreen() {
  const navigation = useNavigation<any>();
  const { goals, stats, earnedAwards } = useStore();

  const getProgress = (goal: any) => {
    if (goal.type === 'pages') return Math.min(stats.totalPages, goal.target);
    if (goal.type === 'books') return Math.min(stats.totalBooks, goal.target);
    if (goal.type === 'daily_books') return Math.min(stats.maxDailyBooks, goal.target);
    return 0;
  };

  const earnedCount = goals.filter(g => getProgress(g) >= g.target).length;

  return (
    <SafeAreaView style={globalStyles.screen}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={globalStyles.pageHeader}>
          <Text style={globalStyles.h1}>Hedeflerim</Text>
          <Text style={[globalStyles.muted, { marginTop: 4 }]}>
            {earnedCount}/{goals.length} hedef tamamlandı
          </Text>
        </View>

        {/* GOALS */}
        <Text style={globalStyles.sectionTitle}>Hedefler</Text>
        {goals.length === 0 ? (
          <View style={globalStyles.emptyState}>
            <Text style={globalStyles.emptyIcon}>🎯</Text>
            <Text style={globalStyles.emptyText}>Henüz hedef eklenmedi</Text>
          </View>
        ) : (
          goals.map(goal => {
            const prog = getProgress(goal);
            const pct = Math.min(100, Math.round((prog / goal.target) * 100));
            const done = prog >= goal.target;
            return (
              <View key={goal.id} style={[globalStyles.card, done && styles.cardDone]}>
                <View style={[globalStyles.row, { marginBottom: 8 }]}>
                  <View style={[styles.goalIconWrap, done && { backgroundColor: colors.greenLight }]}>
                    <Text style={{ fontSize: 20 }}>{goal.emoji}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={globalStyles.h3}>{goal.name}</Text>
                    <Text style={globalStyles.muted}>{goal.description}</Text>
                  </View>
                  <View style={done ? globalStyles.badgeRead : globalStyles.badgeToRead}>
                    <Text style={done ? globalStyles.badgeReadText : globalStyles.badgeToReadText}>
                      {done ? '✓ Tamam' : 'Devam'}
                    </Text>
                  </View>
                </View>
                <View style={styles.progressBg}>
                  <View style={[styles.progressFill,
                    { width: `${pct}%`, backgroundColor: done ? colors.green : colors.accent }
                  ]} />
                </View>
                <View style={[globalStyles.row, { marginTop: 8, justifyContent: 'space-between' }]}>
                  <Text style={globalStyles.muted}>{prog} / {goal.target}</Text>
                  <Text style={[globalStyles.muted, { fontWeight: '600',
                    color: done ? colors.green : colors.accent }]}>{pct}%</Text>
                </View>
              </View>
            );
          })
        )}

        {/* AWARDS */}
        <Text style={[globalStyles.sectionTitle, { marginTop: 8 }]}>Ödüllerim</Text>
        {goals.map(goal => {
          const earned = earnedAwards.find(a => a.goal_id === goal.id);
          return (
            <View key={goal.id}
              style={[globalStyles.card, globalStyles.row, { gap: 14 },
                !earned && { opacity: 0.4 }]}
            >
              <View style={[styles.awardIconWrap,
                earned ? { backgroundColor: colors.amberLight } : { backgroundColor: colors.surface2 }]}>
                <Text style={{ fontSize: 22 }}>{earned ? goal.emoji : '🔒'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[globalStyles.h3, earned && { color: colors.amber }]}>
                  {goal.award_name}
                </Text>
                <Text style={globalStyles.muted}>
                  {earned
                    ? `${format(new Date(earned.earned_at), 'd MMM yyyy', { locale: tr })} kazanıldı`
                    : 'Henüz kazanılmadı'}
                </Text>
              </View>
              {earned && (
                <TouchableOpacity
                  style={styles.shareBtn}
                  onPress={() => navigation.navigate('Share', { award: earned })}
                >
                  <Text style={styles.shareBtnText}>Paylaş</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        <AdBanner />
        <View style={{ height: 24 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  cardDone: {
    borderColor: colors.green,
    borderWidth: 1.5,
  },
  goalIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: colors.accentLight,
    alignItems: 'center', justifyContent: 'center',
  },
  awardIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  progressBg: {
    backgroundColor: colors.surface2, borderRadius: 20, height: 6, overflow: 'hidden',
  },
  progressFill: { height: 6, borderRadius: 20 },
  shareBtn: {
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: radius.sm, borderWidth: 1, borderColor: colors.amber,
  },
  shareBtnText: { fontSize: 12, fontWeight: '600', color: colors.amber },
});
