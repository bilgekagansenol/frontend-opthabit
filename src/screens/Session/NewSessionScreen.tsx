import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Button, Input, Card } from '../../components/common';
import { sessionsApi } from '../../api';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

const DURATION_PRESETS = [15, 25, 30, 45, 60, 90];

const NewSessionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [topic, setTopic] = useState('');
  const [plannedDuration, setPlannedDuration] = useState(25);
  const [customDuration, setCustomDuration] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDurationSelect = (duration: number) => {
    setPlannedDuration(duration);
    setCustomDuration('');
  };

  const handleCustomDuration = (value: string) => {
    setCustomDuration(value);
    const parsed = parseInt(value, 10);
    if (!isNaN(parsed) && parsed > 0) {
      setPlannedDuration(parsed);
    }
  };

  const handleStartSession = async () => {
    if (plannedDuration <= 0) {
      Alert.alert('Hata', 'Lütfen geçerli bir süre girin.');
      return;
    }

    setLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const session = await sessionsApi.create({
        date: today,
        topic: topic.trim() || undefined,
        planned_duration: plannedDuration,
      });

      navigation.replace('ActiveSession', { sessionId: session.id });
    } catch (error: any) {
      console.error('Oturum oluşturulamadı:', error);
      Alert.alert('Hata', 'Oturum başlatılamadı. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🐢</Text>
        <Text style={styles.headerTitle}>Yeni Çalışma Oturumu</Text>
        <Text style={styles.headerSubtitle}>Hedefini belirle ve başla!</Text>
      </View>

      {/* Topic Input */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Çalışma Konusu</Text>
        <Input
          placeholder="Örn: Matematik, İngilizce, Proje..."
          value={topic}
          onChangeText={setTopic}
          containerStyle={styles.topicInput}
        />
      </Card>

      {/* Duration Selection */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Planlanan Süre (dakika)</Text>

        <View style={styles.presetsContainer}>
          {DURATION_PRESETS.map((duration) => (
            <TouchableOpacity
              key={duration}
              style={[
                styles.presetButton,
                plannedDuration === duration && !customDuration && styles.presetButtonActive,
              ]}
              onPress={() => handleDurationSelect(duration)}
            >
              <Text
                style={[
                  styles.presetText,
                  plannedDuration === duration && !customDuration && styles.presetTextActive,
                ]}
              >
                {duration}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.customDurationContainer}>
          <Text style={styles.customLabel}>veya özel süre:</Text>
          <Input
            placeholder="Dakika"
            value={customDuration}
            onChangeText={handleCustomDuration}
            keyboardType="numeric"
            containerStyle={styles.customInput}
          />
        </View>

        <View style={styles.selectedDuration}>
          <Text style={styles.selectedLabel}>Seçilen süre:</Text>
          <Text style={styles.selectedValue}>{plannedDuration} dakika</Text>
        </View>
      </Card>

      {/* Tips */}
      <Card style={styles.tipsCard} variant="filled">
        <Text style={styles.tipsTitle}>💡 İpucu</Text>
        <Text style={styles.tipsText}>
          Pomodoro tekniğine göre 25 dakikalık odaklanma periyotları en verimli çalışma
          süreleridir. Ardından kısa bir mola verin!
        </Text>
      </Card>

      {/* Start Button */}
      <Button
        title="Oturumu Başlat"
        onPress={handleStartSession}
        loading={loading}
        size="large"
        style={styles.startButton}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
  },
  headerIcon: {
    fontSize: 48,
    marginBottom: SPACING.sm,
  },
  headerTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  headerSubtitle: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  topicInput: {
    marginBottom: 0,
  },
  presetsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  presetButton: {
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surfaceVariant,
    minWidth: 50,
    alignItems: 'center',
  },
  presetButtonActive: {
    backgroundColor: COLORS.primary,
  },
  presetText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  presetTextActive: {
    color: COLORS.textOnPrimary,
  },
  customDurationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  customLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  customInput: {
    flex: 1,
    marginBottom: 0,
  },
  selectedDuration: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  selectedLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    marginRight: SPACING.sm,
  },
  selectedValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  tipsCard: {
    marginBottom: SPACING.lg,
  },
  tipsTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  tipsText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  startButton: {
    marginTop: SPACING.md,
  },
});

export default NewSessionScreen;
