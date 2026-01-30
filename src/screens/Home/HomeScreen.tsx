import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Card, Loading } from '../../components/common';
import { useAuth } from '../../contexts';
import { sessionsApi } from '../../api';
import { StudySession } from '../../types';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

const HomeScreen: React.FC = () => {
  const { user } = useAuth();
  const navigation = useNavigation<any>();
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSessions = async () => {
    try {
      const data = await sessionsApi.list();
      setSessions(data);
    } catch (error) {
      console.error('Oturumlar yüklenemedi:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchSessions();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchSessions();
  };

  // Bugünün oturumları
  const today = new Date().toISOString().split('T')[0];
  const todaySessions = sessions.filter((s) => s.date === today);
  const activeSessions = todaySessions.filter((s) => !s.status);
  const completedToday = todaySessions.filter((s) => s.status).length;

  // Toplam istatistikler
  const totalSessions = sessions.length;
  const totalCompleted = sessions.filter((s) => s.status === 'completed').length;
  const totalMinutes = sessions.reduce((acc, s) => acc + (s.actual_duration || 0), 0);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Günaydın';
    if (hour < 18) return 'İyi günler';
    return 'İyi akşamlar';
  };

  if (loading) {
    return <Loading fullScreen message="Yükleniyor..." />;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{getGreeting()},</Text>
          <Text style={styles.username}>{user?.username} 🐢</Text>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{completedToday}</Text>
          <Text style={styles.statLabel}>Bugün</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{totalCompleted}</Text>
          <Text style={styles.statLabel}>Toplam</Text>
        </Card>
        <Card style={styles.statCard}>
          <Text style={styles.statNumber}>{Math.floor(totalMinutes / 60)}s</Text>
          <Text style={styles.statLabel}>Çalışma</Text>
        </Card>
      </View>

      {/* Active Session Alert */}
      {activeSessions.length > 0 && (
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('Sessions', {
              screen: 'ActiveSession',
              params: { sessionId: activeSessions[0].id },
            })
          }
        >
          <Card style={styles.activeSessionCard}>
            <View style={styles.activeSessionContent}>
              <Text style={styles.activeSessionIcon}>⏱️</Text>
              <View style={styles.activeSessionInfo}>
                <Text style={styles.activeSessionTitle}>Aktif Oturum</Text>
                <Text style={styles.activeSessionTopic}>
                  {activeSessions[0].topic || 'Konu belirtilmedi'}
                </Text>
              </View>
              <Text style={styles.activeSessionArrow}>→</Text>
            </View>
          </Card>
        </TouchableOpacity>
      )}

      {/* Start New Session Button */}
      <TouchableOpacity
        style={styles.newSessionButton}
        onPress={() =>
          navigation.navigate('Sessions', {
            screen: 'NewSession',
          })
        }
      >
        <Text style={styles.newSessionIcon}>+</Text>
        <Text style={styles.newSessionText}>Yeni Oturum Başlat</Text>
      </TouchableOpacity>

      {/* Recent Sessions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Son Oturumlar</Text>
        {sessions.slice(0, 5).map((session) => (
          <TouchableOpacity
            key={session.id}
            onPress={() =>
              navigation.navigate('Sessions', {
                screen: 'SessionDetail',
                params: { sessionId: session.id },
              })
            }
          >
            <Card style={styles.sessionCard}>
              <View style={styles.sessionHeader}>
                <Text style={styles.sessionTopic}>
                  {session.topic || 'Konu belirtilmedi'}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    {
                      backgroundColor: session.status
                        ? session.status === 'completed'
                          ? COLORS.sessionCompleted
                          : session.status === 'partial'
                          ? COLORS.sessionPartial
                          : COLORS.sessionDistracted
                        : COLORS.accent,
                    },
                  ]}
                >
                  <Text style={styles.statusText}>
                    {session.status
                      ? session.status === 'completed'
                        ? 'Tamamlandı'
                        : session.status === 'partial'
                        ? 'Kısmi'
                        : 'Dağınık'
                      : 'Aktif'}
                  </Text>
                </View>
              </View>
              <View style={styles.sessionMeta}>
                <Text style={styles.sessionDate}>{session.date}</Text>
                <Text style={styles.sessionDuration}>
                  {session.actual_duration || session.planned_duration} dk
                </Text>
              </View>
            </Card>
          </TouchableOpacity>
        ))}

        {sessions.length === 0 && (
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🐢</Text>
            <Text style={styles.emptyText}>Henüz oturum yok</Text>
            <Text style={styles.emptySubtext}>
              İlk çalışma oturumunu başlatarak yolculuğa başla!
            </Text>
          </Card>
        )}
      </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
  },
  greeting: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
  },
  username: {
    fontSize: FONTS.sizes.title,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.lg,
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
  activeSessionCard: {
    backgroundColor: COLORS.accent,
    marginBottom: SPACING.md,
  },
  activeSessionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  activeSessionIcon: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  activeSessionInfo: {
    flex: 1,
  },
  activeSessionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  activeSessionTopic: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textOnPrimary,
    opacity: 0.8,
  },
  activeSessionArrow: {
    fontSize: FONTS.sizes.xl,
    color: COLORS.textOnPrimary,
  },
  newSessionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SPACING.lg,
  },
  newSessionIcon: {
    fontSize: FONTS.sizes.xxl,
    color: COLORS.textOnPrimary,
    marginRight: SPACING.sm,
  },
  newSessionText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  section: {
    marginTop: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  sessionCard: {
    marginBottom: SPACING.sm,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  sessionTopic: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
    color: COLORS.text,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.full,
  },
  statusText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: COLORS.textOnPrimary,
  },
  sessionMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sessionDate: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  sessionDuration: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptySubtext: {
    fontSize: FONTS.sizes.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});

export default HomeScreen;
