import { authService } from './authService';

export interface NotificationSettingDTO {
  emails: string;
  notifyAllBins: boolean;
  selectedBinIds: number[];
  thresholdPercent: number;
  fullPercent: number;
  cooldownMinutes: number;
  hysteresisPercent: number;
}

const BASE_URL = 'http://localhost:8081/api/notifications';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...authService.getAuthHeader(),
      ...(options?.headers || {}),
    },
    ...options,
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export const notificationService = {
  async getSettings(): Promise<NotificationSettingDTO> {
    return fetchJson<NotificationSettingDTO>(`${BASE_URL}/settings`);
  },
  async updateSettings(payload: Partial<NotificationSettingDTO>): Promise<NotificationSettingDTO> {
    return fetchJson<NotificationSettingDTO>(`${BASE_URL}/settings`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  async sendTest(): Promise<{ message?: string } | string> {
    return fetchJson(`${BASE_URL}/test`, { method: 'POST' });
  },
};

export default notificationService;


