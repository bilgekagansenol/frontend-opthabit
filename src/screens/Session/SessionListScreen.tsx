import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Card, Loading } from '../../components/common';
import { sessionsApi } from '../../api';
import { StudySession } from '../../types';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

const SessionListScreen: React.FC = () => {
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

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'completed':
        return COLORS.sessionCompleted;
      case 'partial':
        return COLORS.sessionPartial;
      case 'distracted':
        return COLORS.sessionDistracted;
      default:
        return COLORS.accent;
    }
  };

  const getStatusText = (status: string | null) => {
    switch (status) {
      case 'completed':
        return 'Tamamlandı';
      case 'partial':
        return 'Kısmi';
      case 'distracted':
        return 'Dağınık';
      default:
        return 'Aktif';
    }
  };

  const renderSession = ({ item }: { item: StudySession }) => (
    <TouchableOpacity
      onPress={() => {
        if (item.status) {
          navigation.navigate('SessionDetail', { sessionId: item.id });
        } else {
          navigation.navigate('ActiveSession', { sessionId: item.id });
        }
      }}
    >
      <Card style={styles.sessionCard}>
        <View style={styles.sessionHeader}>
          <View style={styles.sessionInfo}>
            <Text style={styles.sessionTopic}>{item.topic || 'Konu belirtilmedi'}</Text>
            <Text style={styles.sessionDate}>{item.date}</Text>
          </View>
          <View
            style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}
          >
            <Text style={styles.statusText}>{getStatusText(item.status)}</Text>
          </View>
        </View>

        <View style={styles.sessionDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>Planlanan</Text>
            <Text style={styles.detailValue}>{item.planned_duration} dk</Text>
          </View>
          {item.actual_duration && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Gerçekleşen</Text>
              <Text style={styles.detailValue}>{item.actual_duration} dk</Text>
            </View>
          )}
          {item.difficulty && (
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Zorluk</Text>
              <Text style={styles.detailValue}>{'⭐'.repeat(item.difficulty)}</Text>
            </View>
          )}
        </View>
      </Card>
    </TouchableOpacity>
  );

  if (loading) {
    return <Loading fullScreen message="Oturumlar yükleniyor..." />;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={sessions}
        renderItem={renderSession}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyIcon}>🐢</Text>
            <Text style={styles.emptyText}>Henüz oturum yok</Text>
            <Text style={styles.emptySubtext}>
              Yeni bir çalışma oturumu başlatarak yolculuğa başla!
            </Text>
          </Card>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('NewSession')}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xxl + 60,
  },
  sessionCard: {
    marginBottom: SPACING.md,
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.sm,
  },
  sessionInfo: {
    flex: 1,
    marginRight: SPACING.sm,
  },
  sessionTopic: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  sessionDate: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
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
  sessionDetails: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: SPACING.sm,
    gap: SPACING.lg,
  },
  detailItem: {
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: COLORS.text,
  },
  emptyCard: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
    marginTop: SPACING.xl,
  },
  emptyIcon: {
    fontSize: 64,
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
    paddingHorizontal: SPACING.lg,
  },
  fab: {
    position: 'absolute',
    right: SPACING.lg,
    bottom: SPACING.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  fabIcon: {
    fontSize: 28,
    color: COLORS.textOnPrimary,
    marginTop: -2,
  },
});

export default SessionListScreen;
