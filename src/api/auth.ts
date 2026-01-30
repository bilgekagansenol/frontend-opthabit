import api from './config';
import {
  User,
  RegisterRequest,
  LoginRequest,
  LoginResponse,
  ChangePasswordRequest,
} from '../types';

export const authApi = {
  // Kullanıcı kaydı
  register: async (data: RegisterRequest): Promise<User> => {
    const response = await api.post<User>('/api/auth/register/', data);
    return response.data;
  },

  // Giriş
  login: async (data: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post<LoginResponse>('/api/auth/login/', data);
    return response.data;
  },

  // Token yenileme
  refreshToken: async (refreshToken: string): Promise<{ access: string }> => {
    const response = await api.post<{ access: string }>('/api/auth/token/refresh/', {
      refresh: refreshToken,
    });
    return response.data;
  },

  // Profil görüntüleme
  getProfile: async (): Promise<User> => {
    const response = await api.get<User>('/api/auth/profile/');
    return response.data;
  },

  // Profil güncelleme
  updateProfile: async (data: Partial<User>): Promise<User> => {
    const response = await api.patch<User>('/api/auth/profile/', data);
    return response.data;
  },

  // Şifre değiştirme
  changePassword: async (data: ChangePasswordRequest): Promise<{ detail: string }> => {
    const response = await api.post<{ detail: string }>('/api/auth/change-password/', data);
    return response.data;
  },

  // Hesap silme
  deleteAccount: async (): Promise<void> => {
    await api.delete('/api/auth/delete-account/');
  },
};

export default authApi;
