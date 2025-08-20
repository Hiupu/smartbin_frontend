import React, { Component, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error Boundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-rose-50 to-pink-100 flex items-center justify-center p-4">
          <div className="max-w-lg w-full">
            {/* Glass morphism error card */}
            <div className="bg-white/80 backdrop-blur-lg border border-white/30 rounded-3xl shadow-2xl p-8 text-center">
              {/* Error icon */}
              <div className="relative mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-red-500/25 mx-auto">
                  <AlertTriangle className="w-10 h-10 text-white" />
                </div>
                <div className="absolute -inset-2 bg-gradient-to-br from-red-500 to-rose-600 rounded-3xl opacity-20 blur-xl"></div>
              </div>

              {/* Error message */}
              <h2 className="text-2xl font-bold text-gray-800 mb-3">Oops! Có lỗi xảy ra</h2>
              <p className="text-gray-600 mb-6 leading-relaxed">
                Ứng dụng gặp lỗi không mong muốn. Vui lòng thử lại hoặc liên hệ support.
              </p>

              {/* Error details (development mode) */}
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-left">
                  <h3 className="font-semibold text-red-800 mb-2">Chi tiết lỗi:</h3>
                  <pre className="text-xs text-red-700 overflow-auto max-h-32">
                    {this.state.error.toString()}
                    {this.state.errorInfo?.componentStack}
                  </pre>
                </div>
              )}

              {/* Action buttons */}
              <div className="flex space-x-4">
                <button
                  onClick={this.handleReset}
                  className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-6 rounded-2xl font-semibold hover:from-blue-600 hover:to-indigo-700 transform transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <RefreshCw className="w-5 h-5" />
                    <span>Thử lại</span>
                  </div>
                </button>
                
                <button
                  onClick={this.handleReload}
                  className="flex-1 bg-gradient-to-r from-gray-500 to-slate-600 text-white py-3 px-6 rounded-2xl font-semibold hover:from-gray-600 hover:to-slate-700 transform transition-all duration-300 hover:scale-105 shadow-lg"
                >
                  <div className="flex items-center justify-center space-x-2">
                    <Home className="w-5 h-5" />
                    <span>Tải lại</span>
                  </div>
                </button>
              </div>

              {/* Support info */}
              <div className="mt-6 pt-6 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  Nếu lỗi tiếp tục xảy ra, vui lòng liên hệ: <br />
                  <span className="font-medium">support@smartbin.com</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
