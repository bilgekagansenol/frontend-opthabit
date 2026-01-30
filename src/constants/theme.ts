// OptHabit Theme - Kaplumbağa Temalı Renk Paleti

export const COLORS = {
  // Primary Colors
  primary: '#2F855A',        // Ana yeşil - Kaplumbağa kabuğu
  primaryLight: '#48BB78',   // Açık yeşil
  primaryDark: '#276749',    // Koyu yeşil

  // Accent Colors
  accent: '#4C51BF',         // Mor/Mavi vurgu
  accentLight: '#667EEA',    // Açık mor
  accentDark: '#434190',     // Koyu mor

  // Neutral Colors
  background: '#F7FAFC',     // Açık arka plan
  surface: '#FFFFFF',        // Kart/yüzey rengi
  surfaceVariant: '#EDF2F7', // Alternatif yüzey

  // Text Colors
  text: '#1A202C',           // Ana metin
  textSecondary: '#718096',  // İkincil metin
  textLight: '#A0AEC0',      // Açık metin
  textOnPrimary: '#FFFFFF',  // Primary üzerinde metin

  // Status Colors
  success: '#38A169',        // Başarı
  warning: '#D69E2E',        // Uyarı
  error: '#E53E3E',          // Hata
  info: '#3182CE',           // Bilgi

  // Border Colors
  border: '#E2E8F0',
  borderDark: '#CBD5E0',

  // Specific UI Colors
  inputBackground: '#EDF2F7',
  placeholder: '#A0AEC0',
  disabled: '#CBD5E0',

  // Session Status Colors
  sessionCompleted: '#38A169',
  sessionPartial: '#D69E2E',
  sessionDistracted: '#E53E3E',
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    title: 28,
    hero: 32,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
};
