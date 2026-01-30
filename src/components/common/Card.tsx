import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, SPACING, BORDER_RADIUS, SHADOWS } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'outlined' | 'filled';
}

const Card: React.FC<CardProps> = ({ children, style, variant = 'elevated' }) => {
  const getCardStyle = (): ViewStyle => {
    switch (variant) {
      case 'outlined':
        return {
          ...styles.base,
          borderWidth: 1,
          borderColor: COLORS.border,
        };
      case 'filled':
        return {
          ...styles.base,
          backgroundColor: COLORS.surfaceVariant,
        };
      default:
        return {
          ...styles.base,
          ...SHADOWS.md,
        };
    }
  };

  return <View style={[getCardStyle(), style]}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.md,
  },
});

export default Card;
