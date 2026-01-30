import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Button, Card, Loading } from '../../components/common';
import { sessionsApi } from '../../api';
import { StudySession, SessionStackParamList } from '../../types';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

type SessionDetailRouteProp = RouteProp<SessionStackParamList, 'SessionDetail'>;

const SessionDetailScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<SessionDetailRouteProp>();
  const { sessionId } = route.params;

  const [session, setSession] = useState<StudySession | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchSession();
  }, [sessionId]);

  const fetchSession = async () => {
    try {
      const data = await sessionsApi.get(sessionId);
      setSession(data);
    } catch (error) {
      console.error('Oturum yüklenemedi:', error);
      Alert.alert('Hata', 'Oturum bulunamadı.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Oturumu Sil',
      'Bu oturumu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: deleteSession,
        },
      ]
    );
  };

  const deleteSession = async () => {
    setDeleting(true);
    try {
      await sessionsApi.delete(sessionId);
      navigation.goBack();
    } catch (error) {
      console.error('Oturum silinemedi:', error);
      Alert.alert('Hata', 'Oturum silinemedi.');
      setDeleting(false);
    }
  };

  const getStatusInfo = (status: string | null) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Tamamlandı',
          color: COLORS.sessionCompleted,
          icon: '✓',
          description: 'Harika iş! Hedefine ulaştın.',
        };
      case 'partial':
        return {
          label: 'Kısmi Tamamlandı',
          color: COLORS.sessionPartial,
          icon: '◐',
          description: 'Yarısı da bir şeydir! Devam et.',
        };
      case 'distracted':
        return {
          label: 'Dikkat Dağıldı',
          color: COLORS.sessionDistracted,
          icon: '✗',
          description: 'Olur bazen. Bir dahaki sefere!',
        };
      default:
        return {
          label: 'Aktif',
          color: COLORS.accent,
          icon: '⏱️',
          description: 'Oturum devam ediyor.',
        };
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <Loading fullScreen message="Oturum yükleniyor..." />;
  }

  if (!session) {
    return null;
  }

  const statusInfo = getStatusInfo(session.status);
  const efficiency =
    session.actual_duration && session.planned_duration
      ? Math.round((session.actual_duration / session.planned_duration) * 100)
      : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Status Header */}
      <Card style={{ ...styles.statusCard, borderLeftColor: statusInfo.color }}>
        <View style={styles.statusHeader}>
          <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
          <View style={styles.statusInfo}>
            <Text style={{ ...styles.statusLabel, color: statusInfo.color }}>
              {statusInfo.label}
            </Text>
            <Text style={styles.statusDescription}>{statusInfo.description}</Text>
          </View>
        </View>
      </Card>

      {/* Topic */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Çalışma Konusu</Text>
        <Text style={styles.topicText}>{session.topic || 'Konu belirtilmedi'}</Text>
      </Card>

      {/* Time Info */}
      <Card style={styles.section}>
        <Text style={styles.sectionTitle}>Zaman Bilgileri</Text>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Tarih</Text>
          <Text style={styles.infoValue}>{formatDate(session.date)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Başlangıç</Text>
          <Text style={styles.infoValue}>{formatTime(session.started_at)}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Planlanan Süre</Text>
          <Text style={styles.infoValue}>{session.planned_duration} dakika</Text>
        </View>

        {session.actual_duration && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Gerçekleşen Süre</Text>
            <Text style={styles.infoValue}>{session.actual_duration} dakika</Text>
          </View>
        )}
      </Card>

      {/* Stats */}
      {session.status && (
        <View style={styles.statsContainer}>
          {efficiency !== null && (
            <Card style={styles.statCard}>
              <Text style={styles.statNumber}>{efficiency}%</Text>
              <Text style={styles.statLabel}>Verimlilik</Text>
            </Card>
          )}

          {session.difficulty && (
            <Card style={styles.statCard}>
              <Text style={styles.statNumber}>{'⭐'.repeat(session.difficulty)}</Text>
              <Text style={styles.statLabel}>Zorluk</Text>
            </Card>
          )}
        </View>
      )}

      {/* Motivational Card */}
      <Card style={styles.motivationCard} variant="filled">
        <Text style={styles.motivationIcon}>🐢</Text>
        <Text style={styles.motivationText}>
          {session.status === 'completed'
            ? 'Yavaş ve istikrarlı yarışı kazanır! Tıpkı kaplumbağa gibi.'
            : session.status === 'partial'
            ? 'Her adım önemli. Devam etmeye devam et!'
            : session.status === 'distracted'
            ? 'Yarın yeni bir gün. Tekrar dene!'
            : 'Odaklan ve hedefine ulaş!'}
        </Text>
      </Card>

      {/* Actions */}
      {!session.status && (
        <Button
          title="Oturuma Devam Et"
          onPress={() => navigation.replace('ActiveSession', { sessionId })}
          style={styles.continueButton}
        />
      )}

      <Button
        title="Oturumu Sil"
        onPress={handleDelete}
        variant="ghost"
        loading={deleting}
        style={styles.deleteButton}
        textStyle={styles.deleteButtonText}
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
  statusCard: {
    borderLeftWidth: 4,
    marginBottom: SPACING.md,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusIcon: {
    fontSize: 32,
    marginRight: SPACING.md,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
  },
  statusDescription: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  topicText: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
    color: COLORS.text,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  infoValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    color: COLORS.text,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: SPACING.md,
  },
  statNumber: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  statLabel: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  motivationCard: {
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    marginBottom: SPACING.lg,
  },
  motivationIcon: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  motivationText: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  continueButton: {
    marginBottom: SPACING.sm,
  },
  deleteButton: {
    marginTop: SPACING.md,
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});

export default SessionDetailScreen;
