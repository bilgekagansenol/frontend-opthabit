# OptHabit Frontend - Geliştirme İlerleme Raporu

**Proje**: OptHabit - Ders Çalışma Takip Uygulaması
**Tarih**: 2026-01-30
**Teknoloji**: React Native (Expo) + TypeScript
**Tema**: Kaplumbağa 🐢

---

## 1. Proje Kurulumu

### 1.1 Expo Projesi Oluşturuldu
```bash
npx create-expo-app@latest opthabit-temp --template blank-typescript
```

### 1.2 Kurulan Paketler
```bash
npx expo install \
  @react-navigation/native \
  @react-navigation/native-stack \
  @react-navigation/bottom-tabs \
  react-native-screens \
  react-native-safe-area-context \
  @react-native-async-storage/async-storage \
  axios \
  expo-font \
  expo-splash-screen \
  react-dom \
  react-native-web
```

### 1.3 app.json Yapılandırması
- **name**: OptHabit
- **slug**: opthabit
- **bundleIdentifier** (iOS): com.opthabit.app
- **package** (Android): com.opthabit.app
- **splash backgroundColor**: #2F855A (Primary Green)

---

## 2. Proje Yapısı

```
frontend-opthabit/
├── App.tsx                 # Ana uygulama bileşeni
├── app.json                # Expo yapılandırması
├── package.json
├── tsconfig.json
├── README.md
├── PROGRESS.md             # Bu dosya
├── assets/                 # İkonlar ve görseller
└── src/
    ├── api/                # API katmanı
    │   ├── index.ts        # Export'lar
    │   ├── config.ts       # Axios instance, interceptors
    │   ├── auth.ts         # Kimlik doğrulama API'ları
    │   └── sessions.ts     # Oturum API'ları
    │
    ├── components/
    │   └── common/         # Ortak bileşenler
    │       ├── index.ts
    │       ├── Button.tsx  # Özelleştirilebilir buton
    │       ├── Input.tsx   # Form input bileşeni
    │       ├── Card.tsx    # Kart bileşeni
    │       └── Loading.tsx # Yükleniyor göstergesi
    │
    ├── constants/
    │   └── theme.ts        # Renk paleti, fontlar, spacing
    │
    ├── contexts/
    │   ├── index.ts
    │   └── AuthContext.tsx # Kimlik doğrulama context'i
    │
    ├── hooks/              # (Boş - gelecekte kullanılacak)
    │
    ├── navigation/
    │   ├── index.ts
    │   ├── RootNavigator.tsx    # Auth/Main ayrımı
    │   ├── AuthNavigator.tsx    # Login/Register stack
    │   ├── MainTabNavigator.tsx # Bottom tab navigation
    │   └── SessionNavigator.tsx # Session stack navigation
    │
    ├── screens/
    │   ├── Auth/
    │   │   ├── index.ts
    │   │   ├── LoginScreen.tsx    # Giriş ekranı
    │   │   └── RegisterScreen.tsx # Kayıt ekranı
    │   │
    │   ├── Home/
    │   │   ├── index.ts
    │   │   └── HomeScreen.tsx     # Ana sayfa, istatistikler
    │   │
    │   ├── Profile/
    │   │   ├── index.ts
    │   │   └── ProfileScreen.tsx  # Profil yönetimi
    │   │
    │   └── Session/
    │       ├── index.ts
    │       ├── SessionListScreen.tsx   # Oturum listesi
    │       ├── NewSessionScreen.tsx    # Yeni oturum oluşturma
    │       ├── ActiveSessionScreen.tsx # Aktif oturum (zamanlayıcı)
    │       └── SessionDetailScreen.tsx # Oturum detayı
    │
    ├── types/
    │   └── index.ts        # Tüm TypeScript tipleri
    │
    └── utils/              # (Boş - gelecekte kullanılacak)
```

---

## 3. Tema ve Renkler

### 3.1 Ana Renkler (src/constants/theme.ts)
```typescript
COLORS = {
  // Primary - Kaplumbağa Yeşili
  primary: '#2F855A',
  primaryLight: '#48BB78',
  primaryDark: '#276749',

  // Accent - Mor/Mavi
  accent: '#4C51BF',
  accentLight: '#667EEA',
  accentDark: '#434190',

  // Backgrounds
  background: '#F7FAFC',
  surface: '#FFFFFF',
  surfaceVariant: '#EDF2F7',

  // Text
  text: '#1A202C',
  textSecondary: '#718096',
  textLight: '#A0AEC0',
  textOnPrimary: '#FFFFFF',

  // Status
  success: '#38A169',
  warning: '#D69E2E',
  error: '#E53E3E',

  // Session Status
  sessionCompleted: '#38A169',  // Yeşil
  sessionPartial: '#D69E2E',    // Sarı
  sessionDistracted: '#E53E3E', // Kırmızı
}
```

### 3.2 Spacing & Border Radius
```typescript
SPACING = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 }
BORDER_RADIUS = { sm: 4, md: 8, lg: 12, xl: 16, full: 9999 }
```

---

## 4. API Entegrasyonu

### 4.1 Backend URL
```typescript
// src/api/config.ts
// Platform bazlı dinamik URL (Android emülatör için 10.0.2.2 gerekli)
const getBaseUrl = () => {
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }
  return 'http://localhost:8000';
};
export const API_BASE_URL = getBaseUrl();
```

> **Not:** Android emülatörde `localhost` emülatörün kendisine işaret eder. Host makinaya erişmek için `10.0.2.2` kullanılmalı.

### 4.2 Auth API (src/api/auth.ts)
| Fonksiyon | Endpoint | Açıklama |
|-----------|----------|----------|
| `register(data)` | POST /api/auth/register/ | Kullanıcı kaydı |
| `login(data)` | POST /api/auth/login/ | Giriş, JWT token al |
| `refreshToken(token)` | POST /api/auth/token/refresh/ | Access token yenile |
| `getProfile()` | GET /api/auth/profile/ | Profil bilgisi |
| `updateProfile(data)` | PATCH /api/auth/profile/ | Profil güncelle |
| `changePassword(data)` | POST /api/auth/change-password/ | Şifre değiştir |
| `deleteAccount()` | DELETE /api/auth/delete-account/ | Hesap sil |

### 4.3 Sessions API (src/api/sessions.ts)
| Fonksiyon | Endpoint | Açıklama |
|-----------|----------|----------|
| `list()` | GET /api/sessions/ | Oturumları listele |
| `get(id)` | GET /api/sessions/{id}/ | Oturum detayı |
| `create(data)` | POST /api/sessions/ | Yeni oturum başlat |
| `update(id, data)` | PATCH /api/sessions/{id}/ | Oturum güncelle |
| `complete(id, data)` | POST /api/sessions/{id}/complete/ | Oturumu tamamla |
| `delete(id)` | DELETE /api/sessions/{id}/ | Oturum sil |

### 4.4 Axios Interceptors
- **Request Interceptor**: Her istekte AsyncStorage'dan JWT token alıp Authorization header'a ekler
- **Response Interceptor**: 401 hatalarında refresh token ile otomatik yenileme yapar

---

## 5. TypeScript Tipleri (src/types/index.ts)

### 5.1 User Types
```typescript
interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

interface LoginRequest { username: string; password: string; }
interface LoginResponse { refresh: string; access: string; }
interface RegisterRequest { username: string; email: string; password: string; }
```

### 5.2 Session Types
```typescript
type SessionStatus = 'completed' | 'partial' | 'distracted';

interface StudySession {
  id: number;
  date: string;                    // YYYY-MM-DD
  topic: string | null;
  planned_duration: number;        // dakika
  started_at: string;              // ISO datetime
  status: SessionStatus | null;
  difficulty: number | null;       // 1-5
  actual_duration: number | null;  // dakika
  score: number | null;
  created_at: string;
  updated_at: string;
}

interface CreateSessionRequest {
  date: string;
  topic?: string;
  planned_duration: number;
}

interface CompleteSessionRequest {
  status: SessionStatus;
  difficulty?: number;
}
```

### 5.3 Navigation Types
```typescript
type RootStackParamList = { Auth: undefined; Main: undefined; }
type AuthStackParamList = { Login: undefined; Register: undefined; }
type MainTabParamList = { Home: undefined; Sessions: undefined; Profile: undefined; }
type SessionStackParamList = {
  SessionList: undefined;
  SessionDetail: { sessionId: number };
  NewSession: undefined;
  ActiveSession: { sessionId: number };
}
```

---

## 6. Ekran Detayları

### 6.1 LoginScreen
- Kaplumbağa logosu 🐢
- Username ve password input'ları
- Giriş butonu (loading state)
- Kayıt sayfasına yönlendirme linki
- Form validasyonu

### 6.2 RegisterScreen
- Username, email, password, confirm password
- Client-side validasyon
- API hata mesajlarını gösterme
- Başarılı kayıtta otomatik giriş

### 6.3 HomeScreen
- Selamlama mesajı (günaydın/iyi günler/iyi akşamlar)
- 3 istatistik kartı: Bugün, Toplam, Çalışma Süresi
- Aktif oturum varsa uyarı kartı
- "Yeni Oturum Başlat" butonu
- Son 5 oturum listesi
- Pull-to-refresh

### 6.4 SessionListScreen
- Tüm oturumların listesi
- Her oturum için: konu, tarih, durum badge, süre bilgileri
- FAB (Floating Action Button) ile yeni oturum
- Pull-to-refresh
- Boş state gösterimi

### 6.5 NewSessionScreen
- Konu input'u (opsiyonel)
- Süre seçimi: 15, 25, 30, 45, 60, 90 dk preset'leri
- Özel süre girişi
- Pomodoro ipucu kartı
- "Oturumu Başlat" butonu

### 6.6 ActiveSessionScreen
- Büyük zamanlayıcı dairesi (animasyonlu border)
- Kaplumbağa emoji
- Geçen süre gösterimi (MM:SS veya HH:MM:SS)
- Progress bar
- Duraklat/Devam Et butonu
- Overtime gösterimi (sarı border)
- Tamamlama butonları:
  - ✓ Tamamlandı (yeşil)
  - ◐ Kısmi (sarı)
  - ✗ Dağınık (kırmızı)
- AppState listener ile arka planda süre takibi

### 6.7 SessionDetailScreen
- Durum gösterimi (renk kodlu)
- Motivasyon mesajları
- Zaman bilgileri: tarih, başlangıç, planlanan/gerçekleşen süre
- Verimlilik yüzdesi
- Zorluk gösterimi (yıldızlar)
- Oturum silme butonu

### 6.8 ProfileScreen
- Avatar (kaplumbağa)
- Username ve üyelik tarihi
- Email düzenleme
- Şifre değiştirme (açılır form)
- Uygulama hakkında kartı
- Çıkış yap butonu
- Hesabı sil butonu (onay dialog)

---

## 7. Bileşen Detayları

### 7.1 Button
```typescript
interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}
```

### 7.2 Input
```typescript
interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  containerStyle?: ViewStyle;
  // secureTextEntry için otomatik göz ikonu
}
```

### 7.3 Card
```typescript
interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'outlined' | 'filled';
}
```

### 7.4 Loading
```typescript
interface LoadingProps {
  message?: string;
  size?: 'small' | 'large';
  fullScreen?: boolean;
}
```

---

## 8. AuthContext

### 8.1 State
```typescript
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}
```

### 8.2 Storage Keys
```typescript
STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
}
```

### 8.3 Akış
1. Uygulama açılışında `checkAuth()` çalışır
2. Token varsa `getProfile()` ile kullanıcı bilgisi alınır
3. `isAuthenticated` durumuna göre Auth veya Main navigator gösterilir

---

## 9. Navigation Yapısı

```
RootNavigator
├── AuthNavigator (isAuthenticated = false)
│   ├── Login
│   └── Register
│
└── MainTabNavigator (isAuthenticated = true)
    ├── Home (Tab: 🏠)
    ├── Sessions (Tab: 📚)
    │   └── SessionNavigator (Stack)
    │       ├── SessionList
    │       ├── NewSession
    │       ├── ActiveSession (geri butonu yok, gesture disabled)
    │       └── SessionDetail
    │
    └── Profile (Tab: 👤)
```

---

## 10. Çalıştırma

### Development
```bash
cd /home/archlinux/Documents/Github/frontend-opthabit
npx expo start
```

### Platform Seçimi
- **a**: Android emülatör
- **i**: iOS simülatör (macOS gerekli)
- **w**: Web tarayıcı
- **QR**: Expo Go uygulaması

### Backend Gereksinimi
Backend `http://localhost:8000` adresinde çalışıyor olmalı.

---

## 11. Yapılacaklar (TODO)

- [ ] Custom hook'lar (useSession, useTimer vb.)
- [ ] Offline destek
- [ ] Push notification'lar
- [ ] Tema değiştirme (dark mode)
- [ ] Grafik/istatistik ekranları
- [ ] Haftalık/aylık raporlar
- [ ] Hatırlatıcılar
- [ ] Özel kaplumbağa ikonları/görselleri
- [ ] Animasyonlar (Reanimated)
- [ ] Unit testler
- [ ] E2E testler

---

## 12. Bilinen Sorunlar

1. ~~TypeScript: Style array birleştirme hataları~~ ✅ Düzeltildi (spread operator kullanıldı)
2. Expo port çakışması (8081 kullanımdaysa otomatik port seçimi gerekiyor)
3. ~~Android emülatörde backend'e bağlanamama~~ ✅ Düzeltildi (2026-01-30)

---

## 13. Dosya Konumları Özeti

| Dosya | Konum | Açıklama |
|-------|-------|----------|
| Ana uygulama | `App.tsx` | Provider'lar ve NavigationContainer |
| API config | `src/api/config.ts` | Axios instance, BASE_URL |
| Tema | `src/constants/theme.ts` | Renkler, spacing, fontlar |
| Tipler | `src/types/index.ts` | Tüm TypeScript interface'leri |
| Auth context | `src/contexts/AuthContext.tsx` | Kimlik doğrulama yönetimi |
| Root nav | `src/navigation/RootNavigator.tsx` | Auth/Main ayrımı |

---

*Son güncelleme: 2026-01-30*
