import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Settings as SettingsIcon, Users, MapPin, Activity, Bell } from 'lucide-react';
import { apiService, AreaData, BinData } from '../services/api';
import { useToast } from './Toast';
import Settings from './Settings';
// Notification features removed

const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'bins' | 'areas' | 'users' | 'settings' | 'notifications'>('bins');
  const [bins, setBins] = useState<BinData[]>([]);
  const [areas, setAreas] = useState<AreaData[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  const { showToast } = useToast();

  // Form states
  const [newBin, setNewBin] = useState({
    code: '',
    name: '',
    areaId: '',
    level: 0,
    online: true,
  });

  const [newArea, setNewArea] = useState({
    name: '',
    description: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [binsResponse, areasResponse] = await Promise.all([
        apiService.getBins(),
        apiService.getAreas(),
      ]);

      if (binsResponse.success) setBins(binsResponse.data);
      if (areasResponse.success) setAreas(areasResponse.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateBin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiService.createBin({
        ...newBin,
        areaId: parseInt(newBin.areaId),
      });

      if (response.success) {
        setNewBin({ code: '', name: '', areaId: '', level: 0, online: true });
        setShowCreateModal(false);
        fetchData();
        showToast('Tạo thùng rác thành công!', 'success');
      }
    } catch (error) {
      console.error('Error creating bin:', error);
      showToast('Lỗi tạo thùng rác!', 'error');
    }
  };

  const handleCreateArea = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await apiService.createArea(newArea);

      if (response.success) {
        setNewArea({ name: '', description: '' });
        setShowCreateModal(false);
        fetchData();
        showToast('Tạo khu vực thành công!', 'success');
      }
    } catch (error) {
      console.error('Error creating area:', error);
      showToast('Lỗi tạo khu vực!', 'error');
    }
  };

  const handleDeleteBin = async (id: number) => {
    if (window.confirm('Bạn có chắc muốn xóa thùng rác này?')) {
      try {
        await apiService.deleteBin(id);
        fetchData();
        showToast('Xóa thùng rác thành công!', 'success');
      } catch (error) {
        console.error('Error deleting bin:', error);
        showToast('Lỗi xóa thùng rác!', 'error');
      }
    }
  };

      const TabButton: React.FC<{ 
      tab: 'bins' | 'areas' | 'users' | 'settings' | 'notifications';
      icon: React.ReactNode;
      label: string;
      count?: number;
    }> = ({ tab, icon, label, count }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center space-x-2 px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
        activeTab === tab
          ? 'bg-white/20 text-white shadow-lg backdrop-blur-sm'
          : 'text-white/70 hover:text-white hover:bg-white/10'
      }`}
    >
      {icon}
      <span>{label}</span>
      {count !== undefined && (
        <span className="bg-white/20 text-xs px-2 py-1 rounded-full">{count}</span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 mt-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">🔧 Admin Panel</h1>
              <p className="text-indigo-100">Quản lý hệ thống SmartBin</p>
            </div>
            
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-white/20 hover:bg-white/30 border border-white/30 px-6 py-3 rounded-2xl font-semibold transition-all duration-200 hover:scale-105"
            >
              <div className="flex items-center space-x-2">
                <Plus className="w-5 h-5" />
                <span>Thêm mới</span>
              </div>
            </button>
          </div>

          {/* Navigation tabs */}
          <div className="flex space-x-1 bg-gray-100 p-1 rounded-2xl">
            <button
              onClick={() => setActiveTab('bins')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'bins' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Thùng rác
            </button>
            <button
              onClick={() => setActiveTab('areas')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'areas' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Khu vực
            </button>
            <button
              onClick={() => setActiveTab('users')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'users' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Người dùng
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'notifications' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <Bell className="w-4 h-4 mr-2" />
              Thông báo
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`px-4 py-2 rounded-xl font-medium transition-all ${
                activeTab === 'settings' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <SettingsIcon className="w-4 h-4 mr-2" />
              Cài đặt
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-7xl mx-auto p-6">
        {activeTab === 'bins' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý Thùng rác</h2>
            
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                <p className="text-gray-600 mt-4">Đang tải...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bins.map((bin) => (
                  <div key={bin.id} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center space-x-2">
                        <div className={`w-3 h-3 rounded-full ${
                          bin.status === 'FULL' ? 'bg-red-500' :
                          bin.status === 'WARNING' ? 'bg-amber-500' :
                          bin.status === 'OFFLINE' ? 'bg-gray-400' :
                          'bg-green-500'
                        }`}></div>
                        <span className="font-bold text-gray-800">{bin.code}</span>
                      </div>
                      
                      <div className="flex space-x-2">
                        <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteBin(bin.id)}
                          className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-bold text-lg mb-2">{bin.name}</h3>
                    <p className="text-gray-600 mb-4">{bin.areaName}</p>
                    
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-2">
                        <span>Mức độ đầy</span>
                        <span className="font-bold">{bin.level}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            bin.level >= 90 ? 'bg-red-500' :
                            bin.level >= 70 ? 'bg-amber-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${bin.level}%` }}
                        ></div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600">
                      <div>Trạng thái: <span className="font-medium">{bin.online ? 'Online' : 'Offline'}</span></div>

                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'areas' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý Khu vực</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {areas.map((area) => (
                <div key={area.id} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">{area.name}</h3>
                    <div className="flex space-x-2">
                      <button className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-600 mb-4">{area.description}</p>
                  <div className="text-sm text-gray-500">
                    Số thùng rác: <span className="font-medium">{area.binCount || 0}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Quản lý Người dùng</h2>
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <p className="text-gray-600">Tính năng quản lý người dùng sẽ được phát triển...</p>
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="text-center py-12">
            <Bell className="w-16 h-16 mx-auto mb-4 text-blue-500" />
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Quản lý Thông báo</h2>
            <p className="text-gray-600 mb-6">Quản lý tất cả thông báo hệ thống và cài đặt thông báo</p>
            <button
              
              className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 transition-colors font-medium"
            >
              Mở Quản lý Thông báo
            </button>
          </div>
        )}

        {activeTab === 'settings' && (
          <Settings />
        )}
      </main>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl">
            <h3 className="text-2xl font-bold text-gray-800 mb-6">
              {activeTab === 'bins' ? 'Tạo Thùng rác mới' : 'Tạo Khu vực mới'}
            </h3>

            {activeTab === 'bins' ? (
              <form onSubmit={handleCreateBin} className="space-y-4">
                <input
                  type="text"
                  placeholder="Mã thùng rác (VD: BIN001)"
                  value={newBin.code}
                  onChange={(e) => setNewBin({ ...newBin, code: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                
                <input
                  type="text"
                  placeholder="Tên thùng rác"
                  value={newBin.name}
                  onChange={(e) => setNewBin({ ...newBin, name: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />

                <select
                  value={newBin.areaId}
                  onChange={(e) => setNewBin({ ...newBin, areaId: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Chọn khu vực</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>{area.name}</option>
                  ))}
                </select>

                <input
                  type="number"
                  placeholder="Mức độ đầy (%)"
                  value={newBin.level}
                  onChange={(e) => setNewBin({ ...newBin, level: parseInt(e.target.value) })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min="0"
                  max="100"
                />

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 text-white py-3 rounded-2xl font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Tạo thùng rác
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-400 transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleCreateArea} className="space-y-4">
                <input
                  type="text"
                  placeholder="Tên khu vực"
                  value={newArea.name}
                  onChange={(e) => setNewArea({ ...newArea, name: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                
                <textarea
                  placeholder="Mô tả khu vực"
                  value={newArea.description}
                  onChange={(e) => setNewArea({ ...newArea, description: e.target.value })}
                  className="w-full p-4 border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 h-24 resize-none"
                />

                <div className="flex space-x-4 pt-4">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 text-white py-3 rounded-2xl font-semibold hover:bg-blue-600 transition-colors"
                  >
                    Tạo khu vực
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="flex-1 bg-gray-300 text-gray-700 py-3 rounded-2xl font-semibold hover:bg-gray-400 transition-colors"
                  >
                    Hủy
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Notification Manager Modal */}
      
    </div>
  );
};

export default AdminPanel;
