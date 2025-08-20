import React, { useEffect, useState } from 'react';
import notificationService, { NotificationSettingDTO } from '../services/notificationService';
import apiService from '../services/api';

const NotificationSettings: React.FC = () => {
  const [settings, setSettings] = useState<NotificationSettingDTO | null>(null);
  const [bins, setBins] = useState<{ id: number; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const s = await notificationService.getSettings();
        setSettings(s);
        const res = await apiService.getBins();
        setBins((res.data || []).map(b => ({ id: b.id, name: b.name || b.code })));
      } catch (e: any) {
        setMessage(e.message || 'Lỗi tải cài đặt');
      }
    };
    load();
  }, []);

  const update = async () => {
    if (!settings) return;
    setSaving(true);
    setMessage(null);
    try {
      const updated = await notificationService.updateSettings(settings);
      setSettings(updated);
      setMessage('Đã lưu cài đặt');
    } catch (e: any) {
      setMessage(e.message || 'Lỗi lưu cài đặt');
    } finally {
      setSaving(false);
    }
  };

  const sendTest = async () => {
    try {
      await notificationService.sendTest();
      setMessage('Đã gửi mail thử');
    } catch (e: any) {
      setMessage(e.message || 'Lỗi gửi mail thử');
    }
  };

  if (!settings) return <div className="p-4">Đang tải...</div>;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-md space-y-4">
      <h2 className="text-xl font-bold">Thông báo qua Email</h2>

      {message && <div className="p-3 bg-blue-50 text-blue-700 rounded">{message}</div>}

      <div className="space-y-2">
        <label className="block text-sm font-medium">Email nhận thông báo (ngăn cách dấu phẩy)</label>
        <input className="w-full border rounded p-2" value={settings.emails || ''}
               onChange={e => setSettings({ ...settings, emails: e.target.value })} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium">Ngưỡng cảnh báo (%)</label>
          <input type="number" min={0} max={100} className="w-full border rounded p-2" value={settings.thresholdPercent}
                 onChange={e => setSettings({ ...settings, thresholdPercent: parseInt(e.target.value || '0', 10) })} />
        </div>
        <div>
          <label className="block text-sm font-medium">Ngưỡng đầy (%)</label>
          <input type="number" min={0} max={100} className="w-full border rounded p-2" value={settings.fullPercent}
                 onChange={e => setSettings({ ...settings, fullPercent: parseInt(e.target.value || '0', 10) })} />
        </div>
        <div>
          <label className="block text-sm font-medium">Cooldown (phút)</label>
          <input type="number" min={0} className="w-full border rounded p-2" value={settings.cooldownMinutes}
                 onChange={e => setSettings({ ...settings, cooldownMinutes: parseInt(e.target.value || '0', 10) })} />
        </div>
        <div>
          <label className="block text-sm font-medium">Hysteresis (%)</label>
          <input type="number" min={0} className="w-full border rounded p-2" value={settings.hysteresisPercent}
                 onChange={e => setSettings({ ...settings, hysteresisPercent: parseInt(e.target.value || '0', 10) })} />
        </div>
      </div>

      <div className="flex items-center space-x-3">
        <input type="checkbox" checked={settings.notifyAllBins}
               onChange={e => setSettings({ ...settings, notifyAllBins: e.target.checked })} />
        <span>Nhận thông báo cho tất cả thùng</span>
      </div>

      {!settings.notifyAllBins && (
        <div>
          <label className="block text-sm font-medium mb-2">Chọn thùng</label>
          <div className="border rounded p-2 max-h-48 overflow-auto space-y-1">
            {bins.map(b => {
              const checked = settings.selectedBinIds?.includes(b.id) || false;
              return (
                <label key={b.id} className="flex items-center space-x-2">
                  <input type="checkbox" checked={checked}
                         onChange={(e) => {
                           const list = new Set(settings.selectedBinIds || []);
                           if (e.target.checked) list.add(b.id); else list.delete(b.id);
                           setSettings({ ...settings, selectedBinIds: Array.from(list) });
                         }} />
                  <span>{b.name}</span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-center space-x-3">
        <button onClick={update} disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded">
          {saving ? 'Đang lưu...' : 'Lưu cài đặt'}
        </button>
        <button onClick={sendTest} className="px-4 py-2 bg-green-600 text-white rounded">Gửi mail thử</button>
      </div>
    </div>
  );
};

export default NotificationSettings;


