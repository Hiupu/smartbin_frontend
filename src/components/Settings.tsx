import React, { useState, useEffect } from 'react';
import { Save, AlertCircle, Mail, Trash2, Settings as SettingsIcon, Clock } from 'lucide-react';
import { authService } from '../services/authService';

interface Setting {
  id: number;
  key: string;
  value: string;
  description: string;
}

const Settings: React.FC = () => {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8081/api/settings', {
        headers: {
          'Authorization': `Bearer ${authService.getToken()}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          setSettings(data.data);
        } else {
          setError(data.message);
        }
      } else {
        setError('Không thể tải settings');
      }
    } catch (err) {
      setError('Lỗi kết nối');
    } finally {
      setLoading(false);
    }
  };

  const updateSetting = async (key: string, value: string) => {
    try {
      const response = await fetch(`http://localhost:8081/api/settings/${key}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authService.getToken()}`
        },
        body: JSON.stringify({ value })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.success) {
          // Cập nhật local state
          setSettings(prev => prev.map(s => 
            s.key === key ? { ...s, value } : s
          ));
          setEditingKey(null);
          setEditValue('');
        }
      }
    } catch (err) {
      console.error('Lỗi cập nhật setting:', err);
    }
  };

  const startEditing = (setting: Setting) => {
    setEditingKey(setting.key);
    setEditValue(setting.value);
  };

  const cancelEditing = () => {
    setEditingKey(null);
    setEditValue('');
  };

  const handleSave = (key: string) => {
    updateSetting(key, editValue);
  };

  const getSettingIcon = (key: string) => {
    if (key.includes('email')) return <Mail className="w-5 h-5" />;
    if (key.includes('waste')) return <Trash2 className="w-5 h-5" />;
    return <SettingsIcon className="w-5 h-5" />;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <p className="text-red-600 text-lg">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 flex items-center">
            <SettingsIcon className="w-8 h-8 mr-3 text-blue-500" />
            Cài đặt hệ thống
          </h1>

          <div className="space-y-6">
            {settings.map((setting) => (
              <div key={setting.id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center mb-2">
                      {getSettingIcon(setting.key)}
                      <h3 className="text-lg font-semibold text-gray-800 ml-3">
                        {setting.description || setting.key}
                      </h3>
                    </div>
                    
                    {editingKey === setting.key ? (
                      <div className="flex items-center space-x-3">
                        <input
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          className="flex-1 p-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        <button
                          onClick={() => handleSave(setting.key)}
                          className="px-4 py-3 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors flex items-center"
                        >
                          <Save className="w-4 h-4 mr-2" />
                          Lưu
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="px-4 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-colors"
                        >
                          Hủy
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="text-sm text-gray-600 mb-1">Key: <code className="bg-gray-100 px-2 py-1 rounded">{setting.key}</code></p>
                          <p className="text-lg font-mono text-gray-800">{setting.value}</p>
                        </div>
                        <button
                          onClick={() => startEditing(setting)}
                          className="px-4 py-2 bg-blue-500 text-white rounded-xl hover:bg-blue-600 transition-colors"
                        >
                          Sửa
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
