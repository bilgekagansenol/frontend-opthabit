# OptHabit 🐢

Ders çalışma takip uygulaması - Çalışma alışkanlıklarını takip et, hedeflerine ulaş!

## Özellikler

- 📚 **Çalışma Oturumları**: Zamanlayıcı ile çalışma oturumları oluştur ve takip et
- ⏱️ **Gerçek Zamanlı Takip**: Aktif oturumda geçen süreyi izle
- 📊 **İstatistikler**: Günlük ve toplam çalışma istatistiklerini görüntüle
- 👤 **Kullanıcı Profili**: Profil yönetimi ve şifre değiştirme

## Teknolojiler

- React Native (Expo)
- TypeScript
- React Navigation
- Axios
- AsyncStorage

## Kurulum

```bash
# Bağımlılıkları yükle
npm install

# Uygulamayı başlat
npx expo start
```

## Çalıştırma

```bash
# Android için
npm run android

# iOS için (macOS gerekli)
npm run ios

# Web için
npm run web
```

## Backend Bağlantısı

Uygulama varsayılan olarak `http://localhost:8000` adresindeki backend'e bağlanır.

API URL'ini değiştirmek için `src/api/config.ts` dosyasını düzenleyin:

```typescript
export const API_BASE_URL = 'http://YOUR_BACKEND_URL';
```

## Proje Yapısı

```
src/
├── api/          # API istekleri
├── components/   # Yeniden kullanılabilir bileşenler
├── constants/    # Tema ve sabitler
├── contexts/     # React Context'ler
├── hooks/        # Custom hook'lar
├── navigation/   # Navigasyon yapılandırması
├── screens/      # Uygulama ekranları
├── types/        # TypeScript tipleri
└── utils/        # Yardımcı fonksiyonlar
```

## Renk Paleti

- **Primary Green**: #2F855A (Kaplumbağa kabuğu)
- **Accent Purple**: #4C51BF

## Lisans

MIT
