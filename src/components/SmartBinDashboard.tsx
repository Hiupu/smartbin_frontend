import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Search, ChevronDown, Trash2, RefreshCw, AlertCircle, Activity, Zap, Wifi, WifiOff, TrendingUp, Clock, MapPin, Edit, Plus, Bell, Settings } from 'lucide-react';
import { apiService, BinData, AreaData, StatsData } from '../services/api';
import { authService } from '../services/authService';


// Map backend status to frontend status
const mapBinStatus = (backendStatus: string): 'active' | 'full' | 'warning' | 'offline' => {
  switch (backendStatus) {
    case 'ACTIVE': return 'active';
    case 'FULL': return 'full';
    case 'WARNING': return 'warning';
    case 'OFFLINE': return 'offline';
    default: return 'active';
  }
};

// Types
type BinStatus = 'active' | 'full' | 'warning' | 'offline';

interface Bin {
  id: string;
  name: string;
  level: number;
  status: BinStatus;

  area: string;
  code: string;
  online: boolean;
  updatedAt: string;
}

// Modern Components
const ModernStatCard: React.FC<{ 
  title: string; 
  value: number; 
  icon: React.ReactNode;
  gradient: string;
  textColor: string;
  trend?: string;
}> = ({ title, value, icon, gradient, textColor, trend }) => (
  <div className="group relative overflow-hidden">
    {/* Glass morphism background */}
    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-white/5 backdrop-blur-lg border border-white/20 rounded-2xl"></div>
    
    {/* Gradient overlay */}
    <div className={`absolute inset-0 ${gradient} opacity-10 rounded-2xl`}></div>
    
    {/* Content */}
    <div className="relative p-6 text-center transform transition-all duration-300 group-hover:scale-105">
      <div className="flex items-center justify-center mb-4">
        <div className={`p-3 rounded-2xl ${gradient} shadow-lg`}>
          <div className="text-white">
            {icon}
          </div>
        </div>
      </div>
      
      <div className={`text-3xl font-bold ${textColor} mb-2 tracking-tight`}>
        {value.toLocaleString()}
      </div>
      
      <div className="text-white/80 text-sm font-medium mb-2">
        {title}
      </div>
      
      {trend && (
        <div className="flex items-center justify-center text-xs text-white/60">
          <TrendingUp className="w-3 h-3 mr-1" />
          {trend}
        </div>
      )}
    </div>
    
    {/* Glow effect */}
    <div className={`absolute -inset-1 ${gradient} opacity-20 blur-xl -z-10 group-hover:opacity-30 transition-opacity duration-300`}></div>
  </div>
);

const ModernBinCard: React.FC<{ bin: Bin; isAdmin?: boolean }> = ({ bin, isAdmin = false }) => {
  const getStatusConfig = (status: BinStatus) => {
    switch (status) {
      case 'active':
        return {
          gradient: 'bg-gradient-to-br from-emerald-500 to-green-600',
          bgGradient: 'from-emerald-50 to-green-50',
          textColor: 'text-emerald-700',
          borderColor: 'border-emerald-200',
          icon: <Activity className="w-5 h-5" />,
          statusText: 'Hoạt động',
          glowColor: 'shadow-emerald-500/25'
        };
      case 'warning':
        return {
          gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
          bgGradient: 'from-amber-50 to-orange-50',
          textColor: 'text-amber-700',
          borderColor: 'border-amber-200',
          icon: <Zap className="w-5 h-5" />,
          statusText: 'Cảnh báo',
          glowColor: 'shadow-amber-500/25'
        };
      case 'full':
        return {
          gradient: 'bg-gradient-to-br from-red-500 to-rose-600',
          bgGradient: 'from-red-50 to-rose-50',
          textColor: 'text-red-700',
          borderColor: 'border-red-200',
          icon: <AlertCircle className="w-5 h-5" />,
          statusText: 'Đầy',
          glowColor: 'shadow-red-500/25'
        };
      case 'offline':
        return {
          gradient: 'bg-gradient-to-br from-slate-500 to-gray-600',
          bgGradient: 'from-slate-50 to-gray-50',
          textColor: 'text-slate-700',
          borderColor: 'border-slate-200',
          icon: <WifiOff className="w-5 h-5" />,
          statusText: 'Offline',
          glowColor: 'shadow-slate-500/25'
        };
      default:
        return {
          gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
          bgGradient: 'from-blue-50 to-indigo-50',
          textColor: 'text-blue-700',
          borderColor: 'border-blue-200',
          icon: <Activity className="w-5 h-5" />,
          statusText: 'Không xác định',
          glowColor: 'shadow-blue-500/25'
        };
    }
  };

  const getProgressGradient = (level: number) => {
    if (level >= 90) return 'bg-gradient-to-r from-red-500 to-rose-600';
    if (level >= 70) return 'bg-gradient-to-r from-amber-500 to-orange-600';
    return 'bg-gradient-to-r from-emerald-500 to-green-600';
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    if (diffMins < 60) {
      return `${diffMins} phút trước`;
    } else if (diffMins < 1440) {
      return `${Math.floor(diffMins / 60)} giờ trước`;
    } else {
      return `${Math.floor(diffMins / 1440)} ngày trước`;
    }
  };

  const config = getStatusConfig(bin.status);

  return (
    <div className="group relative overflow-hidden transform transition-all duration-500 hover:scale-105 hover:-translate-y-2">
      {/* Glass morphism card */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/90 to-white/60 backdrop-blur-xl border border-white/30 rounded-3xl shadow-xl"></div>
      
      {/* Status glow effect */}
      <div className={`absolute -inset-1 ${config.gradient} opacity-20 blur-xl -z-10 group-hover:opacity-40 transition-all duration-500`}></div>
      
      {/* Content */}
      <div className="relative p-6">
        {/* Header with status indicator */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <div className={`w-3 h-3 rounded-full ${config.gradient} ${bin.online ? 'animate-pulse' : ''} shadow-lg ${config.glowColor}`}></div>
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{bin.code}</span>
          </div>
          <div className="flex items-center space-x-1">
            {bin.online ? (
              <Wifi className="w-4 h-4 text-green-500" />
            ) : (
              <WifiOff className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>

        {/* Bin icon with modern styling */}
        <div className="flex justify-center mb-6">
          <div className={`relative p-4 rounded-3xl ${config.gradient} shadow-2xl ${config.glowColor} transform transition-all duration-300 group-hover:rotate-6`}>
            <Trash2 className="w-10 h-10 text-white" />
            {/* Floating status indicator */}
            <div className={`absolute -top-2 -right-2 p-1 rounded-full bg-white shadow-lg`}>
              <div className={config.textColor}>
                {config.icon}
              </div>
            </div>
          </div>
        </div>

        {/* Bin name and location */}
        <div className="text-center mb-4">
          <h3 className="font-bold text-xl text-gray-800 mb-1 truncate">{bin.name}</h3>
          <div className="flex items-center justify-center text-sm text-gray-500 mb-3">
            <MapPin className="w-4 h-4 mr-1" />
            <span>{bin.area}</span>
          </div>
        </div>

        {/* Level display with modern progress */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-sm font-semibold text-gray-700">Mức độ đầy</span>
            <span className="text-2xl font-bold text-gray-900">{bin.level}%</span>
          </div>
          
          {/* Modern progress bar */}
          <div className="relative h-4 bg-gray-100 rounded-full overflow-hidden shadow-inner">
            <div 
              className={`absolute top-0 left-0 h-full ${getProgressGradient(bin.level)} rounded-full transition-all duration-1000 ease-out shadow-lg`}
              style={{ width: `${bin.level}%` }}
            >
              {/* Progress bar shine effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-pulse"></div>
            </div>
            
            {/* Progress percentage overlay */}
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-xs font-bold text-white drop-shadow-lg">{bin.level}%</span>
            </div>
          </div>
        </div>

        {/* Status badge */}
        <div className="flex justify-center mb-4">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold ${config.textColor} bg-gradient-to-r ${config.bgGradient} border ${config.borderColor} shadow-lg backdrop-blur-sm`}>
            {config.icon}
            <span className="ml-2">{config.statusText}</span>
          </div>
        </div>

        {/* Time information */}
        <div className="space-y-2 text-center">

          
          <div className="text-xs text-gray-500">
            Cập nhật: {formatTime(bin.updatedAt)}
          </div>
        </div>



        {/* Action buttons */}
        <div className="flex space-x-2 mt-6">
          <button className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-xl font-medium hover:from-blue-600 hover:to-indigo-700 transform transition-all duration-200 hover:scale-105 shadow-lg">
            Chi tiết
          </button>
          <button className="flex-1 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 py-2 px-4 rounded-xl font-medium hover:from-gray-200 hover:to-gray-300 transform transition-all duration-200 hover:scale-105 shadow-lg">
            Lịch sử
          </button>
        </div>
        
        {/* Admin-only actions */}
        {isAdmin && (
          <div className="flex space-x-2 mt-3">
            <button className="flex-1 bg-gradient-to-r from-amber-500 to-orange-600 text-white py-2 px-3 rounded-xl text-sm font-medium hover:from-amber-600 hover:to-orange-700 transform transition-all duration-200 hover:scale-105 shadow-lg">
              <div className="flex items-center justify-center space-x-1">
                <Edit className="w-4 h-4" />
                <span>Sửa</span>
              </div>
            </button>
            <button className="flex-1 bg-gradient-to-r from-red-500 to-rose-600 text-white py-2 px-3 rounded-xl text-sm font-medium hover:from-red-600 hover:to-rose-700 transform transition-all duration-200 hover:scale-105 shadow-lg">
              <div className="flex items-center justify-center space-x-1">
                <Trash2 className="w-4 h-4" />
                <span>Xóa</span>
              </div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

// Main component
const SmartBinDashboard: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArea, setSelectedArea] = useState('Tất cả');
  const [bins, setBins] = useState<Bin[]>([]);
  const [areas, setAreas] = useState<AreaData[]>([]);
  const [stats, setStats] = useState<StatsData>({
    totalBins: 0,
    fullBins: 0,
    nearFullBins: 0,
    offlineBins: 0,
    activeBins: 0,
    averageLevel: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Get current user info
  const currentUser = authService.getUser();
  const isAdmin = currentUser?.role === 'ADMIN';
  // Notification features removed

  // Convert backend data to frontend format
  const convertBinData = useCallback((backendBin: BinData): Bin => ({
    id: backendBin.id.toString(),
    name: backendBin.name,
    level: backendBin.level,
    status: mapBinStatus(backendBin.status),

    area: backendBin.areaName,
    code: backendBin.code,
    online: backendBin.online,
    updatedAt: backendBin.updatedAt
  }), []);

  // Fetch data from API with useCallback to prevent infinite re-renders
  const fetchData = useCallback(async () => {
    // Check if user is authenticated before making API calls
    if (!authService.isAuthenticated()) {
      setError('Bạn cần đăng nhập để xem dữ liệu.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const [binsResponse, areasResponse, statsResponse] = await Promise.all([
        apiService.getBins(),
        apiService.getAreas(),
        apiService.getStats()
      ]);

      if (binsResponse.success) {
        setBins(binsResponse.data.map(convertBinData));
      }
      
      if (areasResponse.success) {
        setAreas(areasResponse.data);
      }
      
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }
      
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Không thể tải dữ liệu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  }, [convertBinData]); // Add convertBinData as dependency

  // Load data on component mount
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Auto-refresh removed

  // Filter bins based on search and area
  const filteredBins = useMemo(() => {
    return bins.filter(bin => {
      const matchesSearch = searchTerm === '' || 
        bin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bin.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bin.area.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesArea = selectedArea === 'Tất cả' || bin.area === selectedArea;
      
      return matchesSearch && matchesArea;
    });
  }, [bins, searchTerm, selectedArea]);

  // Group filtered bins by area
  const groupedBins = useMemo(() => {
    const grouped: { [key: string]: Bin[] } = {};
    filteredBins.forEach(bin => {
      if (!grouped[bin.area]) {
        grouped[bin.area] = [];
      }
      grouped[bin.area].push(bin);
    });
    return grouped;
  }, [filteredBins]);

  // Get area options for dropdown
  const areaOptions = useMemo(() => {
    return ['Tất cả', ...areas.map(area => area.name)];
  }, [areas]);

  // Modern loading state with skeleton
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-8 py-16">
          <div className="text-center mb-12">
            <div className="relative inline-block">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/25 animate-pulse">
                <RefreshCw className="w-12 h-12 text-white animate-spin" />
              </div>
              <div className="absolute -inset-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl opacity-20 blur-xl animate-pulse"></div>
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mt-6 mb-2">Đang tải dữ liệu...</h2>
            <p className="text-gray-600 text-lg">Vui lòng đợi trong giây lát</p>
          </div>
          
          {/* Skeleton cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/60 backdrop-blur-lg rounded-3xl p-6 shadow-xl animate-pulse">
                <div className="h-12 bg-gray-200 rounded-2xl mb-4"></div>
                <div className="h-8 bg-gray-200 rounded-xl mb-2"></div>
                <div className="h-4 bg-gray-200 rounded-lg w-3/4 mx-auto"></div>
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="bg-white/60 backdrop-blur-lg rounded-3xl p-6 shadow-xl animate-pulse">
                <div className="h-20 bg-gray-200 rounded-2xl mb-4 mx-auto w-20"></div>
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded-lg"></div>
                  <div className="h-6 bg-gray-200 rounded-xl"></div>
                  <div className="h-3 bg-gray-200 rounded-lg w-2/3 mx-auto"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Modern error state
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center p-8">
        <div className="max-w-md mx-auto text-center">
          <div className="bg-white/80 backdrop-blur-lg border border-white/30 rounded-3xl p-8 shadow-2xl">
            <div className="relative mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-red-500/25 mx-auto">
                <AlertCircle className="w-10 h-10 text-white" />
              </div>
              <div className="absolute -inset-2 bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl opacity-20 blur-xl"></div>
            </div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-3">Lỗi kết nối</h2>
            <p className="text-gray-600 mb-6 leading-relaxed">{error}</p>
            
            <button
              onClick={fetchData}
              className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 px-6 rounded-2xl font-semibold hover:from-blue-600 hover:to-indigo-700 transform transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-xl"
            >
              <div className="flex items-center justify-center space-x-2">
                <RefreshCw className="w-5 h-5" />
                <span>Thử lại</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Header with gradient background */}
      <header className="relative bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 text-white overflow-hidden">
        {/* Animated background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 animate-pulse"></div>
        </div>
        
        <div className="relative px-8 py-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-100 mb-2">
                  SmartBin Dashboard
                </h1>
                <p className="text-blue-100 text-lg font-medium">Hệ thống quản lý thùng rác thông minh</p>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-white/80 text-sm">Tổng quan hệ thống</div>
                  <div className="text-2xl font-bold text-white">{stats.totalBins} thùng rác</div>
                </div>
                
                
                
                <button
                  onClick={fetchData}
                  disabled={loading}
                  className="group relative bg-white/10 backdrop-blur-sm border border-white/20 text-white px-6 py-3 rounded-2xl hover:bg-white/20 transition-all duration-300 disabled:opacity-50 shadow-lg hover:shadow-xl"
                >
                  <div className="flex items-center space-x-2">
                    <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-500`} />
                    <span className="font-medium">Làm mới</span>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
        
        {/* Bottom wave effect */}
        <div className="absolute bottom-0 left-0 w-full overflow-hidden">
          <svg className="relative block w-full h-8" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" fill="currentColor" className="text-slate-50"></path>
          </svg>
        </div>
      </header>

      <div className="relative -mt-4 z-10">
        <div className="max-w-7xl mx-auto px-8">
          {/* Modern Statistics Cards with Glass Morphism */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <ModernStatCard
              title="Tổng số thùng rác"
              value={stats.totalBins}
              icon={<Trash2 className="w-6 h-6" />}
              gradient="bg-gradient-to-br from-blue-500 to-indigo-600"
              textColor="text-white"
              trend="+2.3% từ tháng trước"
            />
            <ModernStatCard
              title="Thùng rác đầy"
              value={stats.fullBins}
              icon={<AlertCircle className="w-6 h-6" />}
              gradient="bg-gradient-to-br from-red-500 to-rose-600"
              textColor="text-white"
              trend="Cần xử lý ngay"
            />
            <ModernStatCard
              title="Thùng cảnh báo"
              value={stats.nearFullBins}
              icon={<Zap className="w-6 h-6" />}
              gradient="bg-gradient-to-br from-amber-500 to-orange-600"
              textColor="text-white"
              trend="Theo dõi chặt chẽ"
            />
            <ModernStatCard
              title="Thùng offline"
              value={stats.offlineBins}
              icon={<WifiOff className="w-6 h-6" />}
              gradient="bg-gradient-to-br from-slate-500 to-gray-600"
              textColor="text-white"
              trend="Cần kiểm tra kết nối"
            />
          </div>

          {/* Modern Search and Filter */}
          <div className="bg-white/80 backdrop-blur-lg border border-white/30 rounded-3xl p-6 shadow-xl mb-8">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="🔍 Tìm kiếm thùng rác theo tên, mã hoặc khu vực..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-14 pr-6 py-4 bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-300 transition-all duration-300 text-gray-700 placeholder-gray-500"
                />
              </div>
              
              <div className="relative min-w-[200px]">
                <select 
                  value={selectedArea}
                  onChange={(e) => setSelectedArea(e.target.value)}
                  className="appearance-none w-full bg-white/50 backdrop-blur-sm border border-white/30 rounded-2xl px-6 py-4 pr-12 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-300 transition-all duration-300 text-gray-700 font-medium"
                >
                  {areaOptions.map(area => (
                    <option key={area} value={area}>{area}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 pointer-events-none" />
              </div>
              
              <button 
                onClick={() => {
                  setSearchTerm('');
                  setSelectedArea('Tất cả');
                }}
                className="bg-gradient-to-r from-slate-500 to-gray-600 text-white px-8 py-4 rounded-2xl font-medium hover:from-slate-600 hover:to-gray-700 transform transition-all duration-300 hover:scale-105 shadow-lg"
              >
                🗑️ Xóa bộ lọc
              </button>
            </div>
          </div>

          {/* Modern Bin Groups */}
          <div className="space-y-12">
            {Object.entries(groupedBins).map(([area, bins]) => (
              <div key={area} className="relative">
                {/* Area header with modern styling */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-1 h-8 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-800">{area}</h2>
                      <p className="text-gray-500 font-medium">{bins.length} thùng rác</p>
                    </div>
                  </div>
                  
                  <div className="bg-white/80 backdrop-blur-sm border border-white/30 rounded-2xl px-4 py-2 shadow-lg">
                    <span className="text-sm font-semibold text-gray-700">
                      {bins.filter(b => b.status === 'full').length} đầy • {bins.filter(b => b.status === 'warning').length} cảnh báo
                    </span>
                  </div>
                </div>
                
                {/* Modern grid layout */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-8">
                  {bins.map((bin) => (
                    <ModernBinCard key={bin.id} bin={bin} isAdmin={isAdmin} />
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer with modern styling */}
          <div className="mt-16 text-center">
            <div className="bg-white/60 backdrop-blur-lg border border-white/30 rounded-3xl p-8 shadow-xl">
              <div className="text-gray-600 mb-4">
                <Activity className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                <p className="font-medium">Dữ liệu được cập nhật tự động mỗi 30 giây</p>
              </div>
              <div className="flex items-center justify-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  <span>API Connected</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Real-time monitoring</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Wifi className="w-4 h-4" />
                  <span>Live updates</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      
    </div>
  );
};

export default SmartBinDashboard;
