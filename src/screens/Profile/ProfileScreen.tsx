import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Button, Card, Input } from '../../components/common';
import { useAuth } from '../../contexts';
import { authApi } from '../../api';
import { COLORS, FONTS, SPACING, BORDER_RADIUS } from '../../constants/theme';

const ProfileScreen: React.FC = () => {
  const { user, logout, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [email, setEmail] = useState(user?.email || '');
  const [saving, setSaving] = useState(false);

  // Password change
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      const updated = await authApi.updateProfile({ email });
      updateUser(updated);
      setIsEditing(false);
      Alert.alert('Başarılı', 'Profil güncellendi.');
    } catch (error: any) {
      const message = error.response?.data?.email?.[0] || 'Profil güncellenemedi.';
      Alert.alert('Hata', message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      Alert.alert('Hata', 'Yeni şifreler eşleşmiyor.');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Hata', 'Yeni şifre en az 6 karakter olmalı.');
      return;
    }

    setChangingPassword(true);
    try {
      await authApi.changePassword({
        old_password: oldPassword,
        new_password: newPassword,
      });
      Alert.alert('Başarılı', 'Şifre değiştirildi.');
      setShowPasswordChange(false);
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      const message = error.response?.data?.detail || 'Şifre değiştirilemedi.';
      Alert.alert('Hata', message);
    } finally {
      setChangingPassword(false);
    }
  };

  const handleLogout = () => {
    Alert.alert('Çıkış Yap', 'Çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      {
        text: 'Çıkış Yap',
        onPress: logout,
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      'Hesabı Sil',
      'Hesabınızı silmek istediğinize emin misiniz? Bu işlem geri alınamaz ve tüm verileriniz silinecektir.',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Hesabı Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await authApi.deleteAccount();
              logout();
            } catch (error) {
              Alert.alert('Hata', 'Hesap silinemedi.');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('tr-TR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Profile Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarIcon}>🐢</Text>
        </View>
        <Text style={styles.username}>{user?.username}</Text>
        <Text style={styles.memberSince}>
          Üyelik: {formatDate(user?.created_at)}
        </Text>
      </View>

      {/* Profile Info */}
      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Profil Bilgileri</Text>
          {!isEditing && (
            <TouchableOpacity onPress={() => setIsEditing(true)}>
              <Text style={styles.editLink}>Düzenle</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Kullanıcı Adı</Text>
          <Text style={styles.infoValue}>{user?.username}</Text>
        </View>

        {isEditing ? (
          <>
            <Input
              label="E-posta"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <View style={styles.editButtons}>
              <Button
                title="İptal"
                onPress={() => {
                  setIsEditing(false);
                  setEmail(user?.email || '');
                }}
                variant="outline"
                size="small"
                style={styles.editButton}
              />
              <Button
                title="Kaydet"
                onPress={handleUpdateProfile}
                loading={saving}
                size="small"
                style={styles.editButton}
              />
            </View>
          </>
        ) : (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>E-posta</Text>
            <Text style={styles.infoValue}>{user?.email}</Text>
          </View>
        )}
      </Card>

      {/* Password Change */}
      <Card style={styles.section}>
        <TouchableOpacity
          style={styles.sectionHeader}
          onPress={() => setShowPasswordChange(!showPasswordChange)}
        >
          <Text style={styles.sectionTitle}>Şifre Değiştir</Text>
          <Text style={styles.expandIcon}>{showPasswordChange ? '▲' : '▼'}</Text>
        </TouchableOpacity>

        {showPasswordChange && (
          <View style={styles.passwordForm}>
            <Input
              label="Mevcut Şifre"
              value={oldPassword}
              onChangeText={setOldPassword}
              secureTextEntry
              placeholder="••••••••"
            />
            <Input
              label="Yeni Şifre"
              value={newPassword}
              onChangeText={setNewPassword}
              secureTextEntry
              placeholder="••••••••"
            />
            <Input
              label="Yeni Şifre (Tekrar)"
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              placeholder="••••••••"
            />
            <Button
              title="Şifreyi Değiştir"
              onPress={handleChangePassword}
              loading={changingPassword}
            />
          </View>
        )}
      </Card>

      {/* About App */}
      <Card style={styles.section} variant="filled">
        <View style={styles.aboutHeader}>
          <Text style={styles.aboutIcon}>🐢</Text>
          <Text style={styles.aboutTitle}>OptHabit</Text>
        </View>
        <Text style={styles.aboutText}>
          Çalışma alışkanlıklarını takip et, hedeflerine ulaş. Yavaş ve istikrarlı
          yarışı kazanır!
        </Text>
        <Text style={styles.versionText}>Versiyon 1.0.0</Text>
      </Card>

      {/* Actions */}
      <Button
        title="Çıkış Yap"
        onPress={handleLogout}
        variant="outline"
        style={styles.logoutButton}
      />

      <Button
        title="Hesabı Sil"
        onPress={handleDeleteAccount}
        variant="ghost"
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
  header: {
    alignItems: 'center',
    paddingVertical: SPACING.xl,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  avatarIcon: {
    fontSize: 50,
  },
  username: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  memberSince: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  section: {
    marginBottom: SPACING.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: COLORS.text,
  },
  editLink: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.primary,
    fontWeight: '600',
  },
  expandIcon: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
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
  editButtons: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  editButton: {
    flex: 1,
  },
  passwordForm: {
    marginTop: SPACING.sm,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  aboutIcon: {
    fontSize: 24,
    marginRight: SPACING.sm,
  },
  aboutTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  aboutText: {
    fontSize: FONTS.sizes.sm,
    color: COLORS.textSecondary,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  versionText: {
    fontSize: FONTS.sizes.xs,
    color: COLORS.textLight,
  },
  logoutButton: {
    marginTop: SPACING.lg,
  },
  deleteButton: {
    marginTop: SPACING.md,
  },
  deleteButtonText: {
    color: COLORS.error,
  },
});

export default ProfileScreen;
