// User Types
export interface User {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  refresh: string;
  access: string;
}

export interface ChangePasswordRequest {
  old_password: string;
  new_password: string;
}

// Session Types
export type SessionStatus = 'completed' | 'partial' | 'distracted';

export interface StudySession {
  id: number;
  date: string;
  topic: string | null;
  planned_duration: number;
  started_at: string;
  status: SessionStatus | null;
  difficulty: number | null;
  actual_duration: number | null;
  score: number | null;
  created_at: string;
  updated_at: string;
}

export interface CreateSessionRequest {
  date: string;
  topic?: string;
  planned_duration: number;
}

export interface CompleteSessionRequest {
  status: SessionStatus;
  difficulty?: number;
}

export interface UpdateSessionRequest {
  topic?: string;
  planned_duration?: number;
}

// API Response Types
export interface ApiError {
  detail?: string;
  [key: string]: string | string[] | undefined;
}

// Navigation Types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Sessions: undefined;
  Profile: undefined;
};

export type SessionStackParamList = {
  SessionList: undefined;
  SessionDetail: { sessionId: number };
  NewSession: undefined;
  ActiveSession: { sessionId: number };
};
