// src/screens/ShareScreen.tsx
import React, { useRef } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Share, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import { useStore } from '../store/useStore';
import { colors, spacing, radius, globalStyles } from '../utils/theme';

export default function ShareScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { award } = route.params;
  const { profile } = useStore();
  const viewShotRef = useRef<any>(null);
  const goal = award.goal;

  const shareText = `📚 Qitap'ta "${goal?.award_name}" ödülünü kazandım! ${goal?.emoji}\n${goal?.description}\n\n#Qitap #Okuma #Kitap`;

  const handleShareAsImage = async () => {
    try {
      const uri = await viewShotRef.current?.capture();
      if (!uri) return;
      await Share.share({ url: uri, message: shareText });
    } catch { Alert.alert('Hata', 'Görsel paylaşım başarısız'); }
  };

  const handleNativeShare = async () => {
    try { await Share.share({ message: shareText, title: 'Qitap Ödülü' }); }
    catch { Alert.alert('Hata', 'Paylaşım başarısız'); }
  };

  return (
    <SafeAreaView style={[globalStyles.screen, { backgroundColor: colors.surface }]}>
      <ScrollView>
        <View style={[globalStyles.pageHeader, globalStyles.row]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={{ fontSize: 18, color: colors.text }}>←</Text>
          </TouchableOpacity>
          <Text style={globalStyles.h1}>Ödülü Paylaş 🎉</Text>
        </View>

        {/* SHARE CARD */}
        <ViewShot ref={viewShotRef} options={{ format: 'png', quality: 1 }}>
          <View style={styles.shareCard}>
            <View style={styles.shareTop}>
              <Text style={styles.shareLogo}>📚 Qitap</Text>
              <Text style={styles.shareUser}>{profile?.name || 'Kullanıcı'}</Text>
            </View>
            <View style={styles.shareBody}>
              <Text style={styles.shareEmoji}>{goal?.emoji}</Text>
              <Text style={styles.shareAwardName}>{goal?.award_name}</Text>
              <Text style={styles.shareDesc}>{goal?.description}</Text>
            </View>
            <View style={styles.shareFooter}>
              <Text style={styles.shareDate}>
                {new Date(award.earned_at).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </Text>
            </View>
          </View>
        </ViewShot>

        <View style={{ paddingHorizontal: spacing.xl, gap: 12, marginTop: 8 }}>
          <TouchableOpacity style={[globalStyles.btn, globalStyles.btnGold]} onPress={handleShareAsImage}>
            <Text style={{ fontSize: 16 }}>🖼️</Text>
            <Text style={[globalStyles.btnText, globalStyles.btnGoldText]}>Görsel Olarak Paylaş</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[globalStyles.btn, globalStyles.btnOutline]} onPress={handleNativeShare}>
            <Text style={{ fontSize: 16 }}>💬</Text>
            <Text style={[globalStyles.btnText, globalStyles.btnOutlineText]}>Metin Olarak Paylaş</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[globalStyles.btn, globalStyles.btnOutline]} onPress={() => navigation.goBack()}>
            <Text style={[globalStyles.btnText, globalStyles.btnOutlineText]}>Geri Dön</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backBtn: {
    width: 36, height: 36, borderRadius: 10, backgroundColor: colors.surface2,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  shareCard: {
    margin: spacing.xl, borderRadius: radius.xl, overflow: 'hidden',
    borderWidth: 1, borderColor: colors.border,
    shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 4 }, elevation: 4,
  },
  shareTop: {
    backgroundColor: colors.accent, paddingVertical: 20, paddingHorizontal: 24, alignItems: 'center',
  },
  shareLogo: { fontSize: 18, fontWeight: '700', color: colors.white, marginBottom: 6 },
  shareUser: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },
  shareBody: {
    backgroundColor: colors.surface, paddingVertical: 32, paddingHorizontal: 24, alignItems: 'center',
  },
  shareEmoji: { fontSize: 56, marginBottom: 14 },
  shareAwardName: { fontSize: 22, fontWeight: '700', color: colors.text, marginBottom: 8, textAlign: 'center' },
  shareDesc: { fontSize: 13, color: colors.muted, textAlign: 'center', lineHeight: 20 },
  shareFooter: {
    backgroundColor: colors.bg, paddingVertical: 14, paddingHorizontal: 24, alignItems: 'center',
    borderTopWidth: 1, borderTopColor: colors.border,
  },
  shareDate: { fontSize: 12, color: colors.muted },
});
