import api from './config';
import {
  StudySession,
  CreateSessionRequest,
  CompleteSessionRequest,
  UpdateSessionRequest,
} from '../types';

export const sessionsApi = {
  // Oturumları listele
  list: async (): Promise<StudySession[]> => {
    const response = await api.get<StudySession[]>('/api/sessions/');
    return response.data;
  },

  // Oturum detayı
  get: async (id: number): Promise<StudySession> => {
    const response = await api.get<StudySession>(`/api/sessions/${id}/`);
    return response.data;
  },

  // Oturum oluştur (başlat)
  create: async (data: CreateSessionRequest): Promise<StudySession> => {
    const response = await api.post<StudySession>('/api/sessions/', data);
    return response.data;
  },

  // Oturum güncelle
  update: async (id: number, data: UpdateSessionRequest): Promise<StudySession> => {
    const response = await api.patch<StudySession>(`/api/sessions/${id}/`, data);
    return response.data;
  },

  // Oturumu tamamla
  complete: async (id: number, data: CompleteSessionRequest): Promise<StudySession> => {
    const response = await api.post<StudySession>(`/api/sessions/${id}/complete/`, data);
    return response.data;
  },

  // Oturum sil
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/sessions/${id}/`);
  },
};

export default sessionsApi;
