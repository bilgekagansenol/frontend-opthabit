import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Alert,
  AppState,
  AppStateStatus,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Button, Card, Loading } from '../../components/common';
import { sessionsApi } from '../../api';
import { StudySession, SessionStatus, SessionStackParamList } from '../../types';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

type ActiveSessionRouteProp = RouteProp<SessionStackParamList, 'ActiveSession'>;

const ActiveSessionScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<ActiveSessionRouteProp>();
  const { sessionId } = route.params;

  const [session, setSession] = useState<StudySession | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date | null>(null);
  const pausedTimeRef = useRef<number>(0);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    fetchSession();
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [sessionId]);

  // AppState listener - arka plana alındığında süreyi korumak için
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, []);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (
      appStateRef.current.match(/inactive|background/) &&
      nextAppState === 'active'
    ) {
      // Uygulama ön plana geldi, süreyi güncelle
      if (session && startTimeRef.current && !isPaused) {
        const now = new Date();
        const elapsed = Math.floor(
          (now.getTime() - startTimeRef.current.getTime()) / 1000
        );
        setElapsedSeconds(elapsed + pausedTimeRef.current);
      }
    }
    appStateRef.current = nextAppState;
  };

  const fetchSession = async () => {
    try {
      const data = await sessionsApi.get(sessionId);
      setSession(data);

      // Başlangıç zamanını hesapla
      if (data.started_at) {
        startTimeRef.current = new Date(data.started_at);
        const now = new Date();
        const initialElapsed = Math.floor(
          (now.getTime() - startTimeRef.current.getTime()) / 1000
        );
        setElapsedSeconds(initialElapsed);
        startTimer();
      }
    } catch (error) {
      console.error('Oturum yüklenemedi:', error);
      Alert.alert('Hata', 'Oturum bulunamadı.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const startTimer = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    intervalRef.current = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
  };

  const togglePause = () => {
    if (isPaused) {
      // Devam et
      startTimer();
      setIsPaused(false);
    } else {
      // Duraklat
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      pausedTimeRef.current = elapsedSeconds;
      setIsPaused(true);
    }
  };

  const handleComplete = (status: SessionStatus) => {
    Alert.alert(
      'Oturumu Tamamla',
      `Oturumu "${status === 'completed' ? 'Tamamlandı' : status === 'partial' ? 'Kısmi' : 'Dağınık'}" olarak işaretlemek istediğinize emin misiniz?`,
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Tamamla',
          onPress: () => completeSession(status),
        },
      ]
    );
  };

  const completeSession = async (status: SessionStatus, difficulty?: number) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    setCompleting(true);
    try {
      await sessionsApi.complete(sessionId, { status, difficulty });
      navigation.replace('SessionDetail', { sessionId });
    } catch (error: any) {
      console.error('Oturum tamamlanamadı:', error);
      Alert.alert('Hata', error.response?.data?.detail || 'Oturum tamamlanamadı.');
      setCompleting(false);
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getProgress = (): number => {
    if (!session) return 0;
    const plannedSeconds = session.planned_duration * 60;
    return Math.min((elapsedSeconds / plannedSeconds) * 100, 100);
  };

  const isOvertime = (): boolean => {
    if (!session) return false;
    return elapsedSeconds > session.planned_duration * 60;
  };

  if (loading) {
    return <Loading fullScreen message="Oturum yükleniyor..." />;
  }

  if (!session) {
    return null;
  }

  const progress = getProgress();
  const overtime = isOvertime();

  return (
    <View style={styles.container}>
      {/* Timer Circle */}
      <View style={styles.timerContainer}>
        <View
          style={[
            styles.timerCircle,
            overtime && styles.timerCircleOvertime,
            isPaused && styles.timerCirclePaused,
          ]}
        >
          <Text style={styles.timerIcon}>🐢</Text>
          <Text style={[styles.timerText, overtime && styles.timerTextOvertime]}>
            {formatTime(elapsedSeconds)}
          </Text>
          <Text style={styles.timerLabel}>
            {overtime ? 'Ek Süre' : isPaused ? 'Duraklatıldı' : 'Geçen Süre'}
          </Text>
        </View>

        {/* Progress indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressBar, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {Math.floor(elapsedSeconds / 60)} / {session.planned_duration} dakika
        </Text>
      </View>

      {/* Session Info */}
      <Card style={styles.infoCard}>
        <Text style={styles.topicLabel}>Çalışma Konusu</Text>
        <Text style={styles.topicText}>{session.topic || 'Konu belirtilmedi'}</Text>
      </Card>

      {/* Control Buttons */}
      <View style={styles.controls}>
        <Button
          title={isPaused ? 'Devam Et' : 'Duraklat'}
          onPress={togglePause}
          variant="outline"
          style={styles.controlButton}
        />
      </View>

      {/* Complete Buttons */}
      <View style={styles.completeSection}>
        <Text style={styles.completeSectionTitle}>Oturumu Tamamla</Text>
        <View style={styles.completeButtons}>
          <Button
            title="✓ Tamamlandı"
            onPress={() => handleComplete('completed')}
            loading={completing}
            style={{ ...styles.completeButton, backgroundColor: COLORS.sessionCompleted }}
          />
          <Button
            title="◐ Kısmi"
            onPress={() => handleComplete('partial')}
            loading={completing}
            style={{ ...styles.completeButton, backgroundColor: COLORS.sessionPartial }}
          />
          <Button
            title="✗ Dağınık"
            onPress={() => handleComplete('distracted')}
            loading={completing}
            style={{ ...styles.completeButton, backgroundColor: COLORS.sessionDistracted }}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.md,
  },
  timerContainer: {
    alignItems: 'center',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  timerCircle: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 6,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  timerCircleOvertime: {
    borderColor: COLORS.warning,
  },
  timerCirclePaused: {
    borderColor: COLORS.textSecondary,
    opacity: 0.8,
  },
  timerIcon: {
    fontSize: 40,
    marginBottom: SPACING.xs,
  },
  timerText: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.primary,
    fontVariant: ['tabular-nums'],
  },
  timerTextOvertime: {
    color: COLORS.warning,
  },
  timerLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  progressContainer: {
    width: '80%',
    height: 8,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: BORDER_RADIUS.full,
    marginTop: SPACING.lg,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.full,
  },
  progressText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  infoCard: {
    marginBottom: SPACING.lg,
    alignItems: 'center',
  },
  topicLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xs,
  },
  topicText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  controlButton: {
    minWidth: 150,
  },
  completeSection: {
    marginTop: 'auto',
    paddingBottom: SPACING.lg,
  },
  completeSectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  completeButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  completeButton: {
    flex: 1,
  },
});

export default ActiveSessionScreen;
