# 📚 QITAP — TAM KURULUM REHBERİ

## PROJE DOSYA YAPISI

```
KitabligimApp/
├── App.tsx                          ← Uygulama girişi
├── package.json                     ← Bağımlılıklar
├── supabase_schema.sql              ← Veritabanı şeması
├── src/
│   ├── services/
│   │   └── supabase.ts             ← Supabase bağlantısı (URL + KEY buraya)
│   ├── store/
│   │   └── useStore.ts             ← Global state (Zustand)
│   ├── navigation/
│   │   └── AppNavigator.tsx        ← Sayfa yönlendirme
│   ├── screens/
│   │   ├── AuthScreen.tsx          ← Giriş / Kayıt
│   │   ├── HomeScreen.tsx          ← Ana Sayfa
│   │   ├── LibraryScreen.tsx       ← Qitap
│   │   ├── AddBookScreen.tsx       ← Kitap Ekle
│   │   ├── BookDetailScreen.tsx    ← Kitap Detay
│   │   ├── GoalsScreen.tsx         ← Hedeflerim
│   │   ├── ShareScreen.tsx         ← Ödül Paylaş
│   │   ├── ProfileScreen.tsx       ← Profil
│   │   └── AdminScreen.tsx         ← Yönetim Paneli (root)
│   ├── components/
│   │   └── AdBanner.tsx            ← AdMob banner (320x50)
│   ├── types/
│   │   └── index.ts                ← TypeScript tipleri
│   └── utils/
│       └── theme.ts                ← Renkler, stiller, spacing
```

---

## BÖLÜM 1: GELİŞTİRME ORTAMI KURULUMU

### Gereksinimler
- Node.js 18+  →  https://nodejs.org
- Java JDK 17  →  https://adoptium.net
- Android Studio  →  https://developer.android.com/studio
- React Native CLI  →  `npm install -g react-native-cli`

### 1.1 React Native ortamını kur
```bash
# Tüm adımlar için resmi rehber:
# https://reactnative.dev/docs/environment-setup
# "React Native CLI Quickstart" > "Android" seçin

# Windows için ek: Android SDK, ANDROID_HOME env değişkeni
```

### 1.2 Projeyi başlat
```bash
# Proje klasörüne gir
cd KitabligimApp

# Bağımlılıkları yükle
npm install

# iOS için (Mac gerektirir)
cd ios && pod install && cd ..
```

---

## BÖLÜM 2: SUPABASE KURULUMU (SIFIRDAN)

### 2.1 Hesap ve Proje Oluştur
1. https://supabase.com → **Start for free** → GitHub ile giriş
2. **New Project** → Proje adı: `kitabligim`
3. Şifre belirleyin → **Create new project** (1-2 dk bekleyin)

### 2.2 Veritabanı Şemasını Yükle
1. Sol menü → **SQL Editor** → **New Query**
2. `supabase_schema.sql` dosyasının tüm içeriğini yapıştırın
3. **Run** (▶) butonuna tıklayın
4. "Success" mesajı görmelisiniz

### 2.3 API Bilgilerini Al
1. Sol menü → **Settings** → **API**
2. Şu değerleri kopyalayın:
   - **Project URL**: `https://XXXX.supabase.co`
   - **anon / public key**: `eyJXXXXXXXXXXX...`

### 2.4 Koda Yaz
`src/services/supabase.ts` dosyasını açın:
```typescript
const SUPABASE_URL = 'https://XXXX.supabase.co';        // ← buraya
const SUPABASE_ANON_KEY = 'eyJXXXXXXXXXXXXX...';       // ← buraya
```

### 2.5 Root Admin Oluştur
1. Supabase → **Authentication** → **Users** → **Add User**
2. Email: `root@kitabligim.com`
3. Password: Güçlü bir şifre belirleyin
4. **Create User** tıklayın
5. SQL Editor'da şu komutu çalıştırın:
```sql
UPDATE public.profiles 
SET is_root = true 
WHERE email = 'root@kitabligim.com';
```

### 2.6 Auth Ayarları
1. Supabase → **Authentication** → **Settings**
2. **Email confirm** → Test aşamasında kapatabilirsiniz
3. Hazır olduğunda tekrar açın

---

## BÖLÜM 3: GOOGLE ADMOB KURULUMU

### 3.1 AdMob Hesabı
1. https://admob.google.com → Google hesabıyla giriş
2. **Apps** → **Add App** → **Android**
3. Play Store'da yok → Manuel ekle → App adı: `Qitap`
4. Oluşturulunca **App ID**'yi kopyalayın: `ca-app-pub-XXXX~XXXX`

### 3.2 Banner Ad Unit Oluştur
1. Uygulamanızın altında **Add Ad Unit** → **Banner**
2. Ad unit adı: `Ana Sayfa Banner`
3. **Create Ad Unit** → **Unit ID**'yi kopyalayın: `ca-app-pub-XXXX/XXXX`

### 3.3 Kodlara Ekle

**`src/components/AdBanner.tsx`** — ✅ Zaten yerleştirildi:
```typescript
const BANNER_AD_UNIT_ID = __DEV__
  ? TestIds.BANNER
  : 'ca-app-pub-8963112813114431/8499430051';
```

**`android/app/src/main/AndroidManifest.xml`** içinde `<application>` tagına — ✅ Zaten yerleştirildi:
```xml
<meta-data
  android:name="com.google.android.gms.ads.APPLICATION_ID"
  android:value="ca-app-pub-8963112813114431~1454541951"/>
```

### 3.4 iOS için (opsiyonel)
`ios/KitabligimApp/Info.plist` içine:
```xml
<key>GADApplicationIdentifier</key>
<string>ca-app-pub-8963112813114431~1454541951</string>
```

---

## BÖLÜM 4: UYGULAMAYI ÇALIŞTIR

### Emülatör ile test
```bash
# Android emülatörü aç (Android Studio'dan)
npx react-native run-android

# iOS (Mac gerektirir)
npx react-native run-ios
```

### Gerçek cihazda test
1. Android cihazda: **Ayarlar** → **Geliştirici Seçenekleri** → **USB Hata Ayıklama** açık
2. USB ile bağlayın
3. `npx react-native run-android`

---

## BÖLÜM 5: PLAY STORE'A YÜKLEME

### 5.1 Release Build Al
```bash
cd android

# Keystore oluştur (ilk seferinde)
keytool -genkeypair -v -storetype PKCS12 \
  -keystore my-upload-key.keystore \
  -alias my-key-alias \
  -keyalg RSA -keysize 2048 -validity 10000

# gradle.properties'e keystore bilgilerini ekle:
# MYAPP_UPLOAD_STORE_FILE=my-upload-key.keystore
# MYAPP_UPLOAD_KEY_ALIAS=my-key-alias
# MYAPP_UPLOAD_STORE_PASSWORD=şifreniz
# MYAPP_UPLOAD_KEY_PASSWORD=şifreniz

# Release AAB oluştur
./gradlew bundleRelease
```

Çıktı: `android/app/build/outputs/bundle/release/app-release.aab`

### 5.2 Play Console
1. https://play.google.com/console → **Uygulama Oluştur**
2. Uygulama adı: **Qitap**
3. Tüm zorunlu alanları doldurun
4. **Üretim** → **Yayın Oluştur** → `.aab` dosyasını yükleyin

### 5.3 Gerekli Ekranlar (Play Store için)
- 2+ ekran görüntüsü (en az 1080x1920)
- 512x512 uygulama ikonu
- 1024x500 öne çıkan grafik

---

## BÖLÜM 6: UYGULAMA İKONU

`android/app/src/main/res/` klasöründe:
- `mipmap-hdpi/ic_launcher.png` → 72x72
- `mipmap-xhdpi/ic_launcher.png` → 96x96
- `mipmap-xxhdpi/ic_launcher.png` → 144x144
- `mipmap-xxxhdpi/ic_launcher.png` → 192x192

Araç: https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html

---

## BÖLÜM 7: ÖNEMLİ NOTLAR

### Veri Mimarisi
| Nerede | Ne saklanır |
|--------|-------------|
| Supabase PostgreSQL | Tüm kullanıcı verileri, kitaplar, hedefler, ödüller |
| Supabase Auth | Kimlik doğrulama (JWT token) |
| AsyncStorage (telefon) | Oturum token'ı (otomatik login için) |

**Kullanıcı telefonu değişirse:** Yeni cihazda giriş yapınca tüm veriler Supabase'den otomatik gelir.
**İnternet yoksa:** Mevcut oturum kalır ama yeni veri eklenemez/çekilemez.

### Güvenlik (RLS)
- Her kullanıcı sadece kendi kitaplarını görür
- Root admin herkesi görebilir
- Hedefler herkes tarafından okunabilir, sadece root yazabilir
- Kazanılan ödüller kullanıcı izole

### Ücretsiz Supabase Limitleri
- 500 MB veritabanı
- 50.000 aktif kullanıcı/ay
- 2 GB bant genişliği
→ Başlangıç için fazlasıyla yeterli!

---

## HIZLI BAŞLANGIÇ ÖZETİ

```
1. npm install
2. Supabase kur → URL + KEY → supabase.ts'e yaz
3. SQL şemasını çalıştır
4. Root kullanıcı oluştur
5. AdMob App ID → AndroidManifest.xml'e yaz
6. AdMob Unit ID → AdBanner.tsx'e yaz
7. npx react-native run-android
8. Test et → Release build al → Play Store'a yükle
```

---

Sorularınız için: Her adımda yardımcı olabilirim! 🚀
