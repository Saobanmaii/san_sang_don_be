import type {
  BabyStage,
  CryingGuideResponse,
  EmergencyGuide,
  LocalProfile,
  Milestone,
  NormalityCheckResponse,
  Pose3D,
  QaAskResponse,
  QaSuggestion,
  UserProfile,
  VrSessionDetail,
} from '../types';

const API_BASE = '/api';
const TOKEN_KEY = 'pino_jwt_token';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

async function fetchJson<T>(path: string, options: RequestInit = {}, cacheKey?: string): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    if (!res.ok) {
      let msg = `Lỗi máy chủ (${res.status})`;
      try {
        const body = await res.json();
        if (body?.message) msg = body.message;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(msg);
    }
    const data = (await res.json()) as T;
    if (cacheKey) {
      try {
        localStorage.setItem(`pino_cache_${cacheKey}`, JSON.stringify(data));
      } catch {
        // ignore storage quota errors
      }
    }
    return data;
  } catch (err) {
    if (cacheKey) {
      const cached = localStorage.getItem(`pino_cache_${cacheKey}`);
      if (cached) {
        return JSON.parse(cached) as T;
      }
    }
    throw err;
  }
}

export const api = {
  getCryingGuide: (ageWeeks: number) =>
    fetchJson<CryingGuideResponse>(`/crying-guide?ageWeeks=${ageWeeks}`, {}, `crying_${ageWeeks}`),

  getQaSuggestions: (stage: BabyStage, ageWeeks: number) =>
    fetchJson<QaSuggestion[]>(`/qa/suggestions?stage=${stage}&ageWeeks=${ageWeeks}`, {}, `qa_sug_${stage}`),

  askQa: (question: string, stage: BabyStage, ageWeeks: number) =>
    fetchJson<QaAskResponse>('/qa/ask', {
      method: 'POST',
      body: JSON.stringify({ question, stage, ageWeeks }),
    }),

  getNormalityCheck: (ageWeeks: number) =>
    fetchJson<NormalityCheckResponse>(`/normality-check?ageWeeks=${ageWeeks}`, {}, `norm_${ageWeeks}`),

  getMilestones: (stage: BabyStage, ageWeeks: number) =>
    fetchJson<Milestone[]>(`/milestones?stage=${stage}&ageWeeks=${ageWeeks}`, {}, `mile_${stage}`),

  getPoses3D: () => fetchJson<Pose3D[]>('/poses-3d', {}, 'poses_3d'),

  getEmergencyGuides: () => fetchJson<EmergencyGuide[]>('/emergency-guides', {}, 'emergency_guides'),

  getVrSessionByCode: (code: string) =>
    fetchJson<VrSessionDetail>(`/vr/sessions/code/${encodeURIComponent(code.trim())}`),

  claimVrSession: (claimCode: string) =>
    fetchJson<VrSessionDetail>('/vr/sessions/claim', {
      method: 'POST',
      body: JSON.stringify({ claimCode: claimCode.trim() }),
    }),

  getMySessions: () => fetchJson<VrSessionDetail[]>('/me/sessions'),

  register: (payload: { email: string; password: string; fullName: string; role: 'MOTHER' | 'FATHER' }) =>
    fetchJson<{ token: string; user: UserProfile }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    fetchJson<{ token: string; user: UserProfile }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getMe: () => fetchJson<UserProfile>('/auth/me'),

  updateProfile: (payload: Partial<LocalProfile>) =>
    fetchJson<UserProfile>('/me/profile', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  checkFoodAi: (query: string, pregnancyWeek: number) =>
    fetchJson<{
      query: string;
      level: 'safe' | 'caution' | 'avoid';
      title: string;
      summary: string;
      preparationTip: string;
      mode: string;
      source: string;
    }>('/ai/food-check', {
      method: 'POST',
      body: JSON.stringify({ query, pregnancyWeek }),
    }),

  checkSymptomAi: (payload: {
    query: string;
    stoolColor?: string;
    stage: BabyStage;
    ageWeeks: number;
  }) =>
    fetchJson<{
      query: string;
      tier: 'home' | 'see_doctor' | 'emergency';
      title: string;
      headline: string;
      actions: string[];
      redFlags: string[];
      mode: string;
      emergencyScenarioId?: string;
      source: string;
    }>('/ai/symptom-check', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
};
