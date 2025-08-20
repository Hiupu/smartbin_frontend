import React, { useState, useEffect } from 'react';
import SmartBinDashboard from './components/SmartBinDashboard';
import ApiTest from './components/ApiTest';
import Login from './components/Login';
import AdminPanel from './components/AdminPanel';
import { ToastProvider } from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';
import { LayoutDashboard, TestTube, Sparkles, LogOut, Settings, User, Bell } from 'lucide-react';
import NotificationSettings from './components/NotificationSettings';
import { authService } from './services/authService';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState<'dashboard' | 'test' | 'admin' | 'notify'>('dashboard');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const isValid = await authService.validateToken();
      if (isValid) {
        const userData = authService.getUser();
        setUser(userData);
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
        setUser(null);
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setIsAuthenticated(false);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const handleLoginSuccess = () => {
    checkAuth();
  };

  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setUser(null);
    setCurrentView('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-500/25 animate-pulse mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">SmartBin</h2>
          <p className="text-gray-600">Đang kiểm tra phiên đăng nhập...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <ToastProvider>
        <Login onLoginSuccess={handleLoginSuccess} />
      </ToastProvider>
    );
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <div className="App min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Modern Navigation with User Info */}
      <nav className="relative bg-white/80 backdrop-blur-lg border-b border-white/30 shadow-lg">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-indigo-500/5"></div>
        
        <div className="relative max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-lg">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                  SmartBin Management
                </h1>
                <p className="text-sm text-gray-500 font-medium">
                  {user?.role === 'ADMIN' ? '🔧 Admin Dashboard' : '👤 User Dashboard'}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Navigation buttons */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentView('dashboard')}
                  className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                    currentView === 'dashboard'
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/25'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <LayoutDashboard className={`w-5 h-5 ${currentView === 'dashboard' ? '' : 'group-hover:scale-110'} transition-transform duration-200`} />
                    <span>Dashboard</span>
                  </div>
                  {currentView === 'dashboard' && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl opacity-30 blur-lg -z-10"></div>
                  )}
                </button>

                {/* Admin-only panel */}
                {user?.role === 'ADMIN' && (
                  <button
                    onClick={() => setCurrentView('admin')}
                    className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                      currentView === 'admin'
                        ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg shadow-purple-500/25'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Settings className={`w-5 h-5 ${currentView === 'admin' ? '' : 'group-hover:scale-110'} transition-transform duration-200`} />
                      <span>Admin</span>
                    </div>
                    {currentView === 'admin' && (
                      <div className="absolute -inset-1 bg-gradient-to-r from-purple-500 to-pink-600 rounded-2xl opacity-30 blur-lg -z-10"></div>
                    )}
                  </button>
                )}
                <button
                  onClick={() => setCurrentView('notify')}
                  className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                    currentView === 'notify'
                      ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <Bell className={`w-5 h-5 ${currentView === 'notify' ? '' : 'group-hover:scale-110'} transition-transform duration-200`} />
                    <span>Thông báo</span>
                  </div>
                  {currentView === 'notify' && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-orange-600 rounded-2xl opacity-30 blur-lg -z-10"></div>
                  )}
                </button>
                
                <button
                  onClick={() => setCurrentView('test')}
                  className={`group relative px-6 py-3 rounded-2xl font-semibold transition-all duration-300 ${
                    currentView === 'test'
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/25'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 backdrop-blur-sm'
                  }`}
                >
                  <div className="flex items-center space-x-2">
                    <TestTube className={`w-5 h-5 ${currentView === 'test' ? '' : 'group-hover:scale-110'} transition-transform duration-200`} />
                    <span>API Test</span>
                  </div>
                  {currentView === 'test' && (
                    <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500 to-green-600 rounded-2xl opacity-30 blur-lg -z-10"></div>
                  )}
                </button>
              </div>

              {/* User info and logout */}
              <div className="flex items-center space-x-3">
                <div className="text-right">
                  <div className="text-sm font-semibold text-gray-800">{user?.fullName}</div>
                  <div className={`text-xs font-medium ${
                    user?.role === 'ADMIN' ? 'text-purple-600' : 'text-blue-600'
                  }`}>
                    {user?.role === 'ADMIN' ? '👑 Administrator' : '👤 User'}
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <div className={`p-2 rounded-2xl ${
                    user?.role === 'ADMIN' 
                      ? 'bg-gradient-to-br from-purple-500 to-pink-600' 
                      : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                  } shadow-lg`}>
                    <User className="w-5 h-5 text-white" />
                  </div>
                  
                  <button
                    onClick={handleLogout}
                    className="group relative bg-red-500/10 hover:bg-red-500/20 border border-red-200 text-red-600 px-4 py-2 rounded-2xl font-medium transition-all duration-300 hover:scale-105"
                  >
                    <div className="flex items-center space-x-2">
                      <LogOut className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" />
                      <span>Đăng xuất</span>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative pt-4">
        {currentView === 'dashboard' && <SmartBinDashboard />}
        {currentView === 'admin' && user?.role === 'ADMIN' && <AdminPanel />}
        {currentView === 'test' && <ApiTest />}
        {currentView === 'notify' && <NotificationSettings />}
      </main>
        </div>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
