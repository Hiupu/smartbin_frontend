// API Service for SmartBin Backend Integration
import { authService } from './authService';

// Dynamic API base URL that can work with both localhost and IPv4 addresses
const getApiBaseUrl = (): string => {
  // Check if we're in development mode
  if (process.env.NODE_ENV === 'development') {
    // Try to get from environment variable first
    const envUrl = process.env.REACT_APP_API_BASE_URL;
    if (envUrl) {
      return envUrl;
    }
    
    // Check if we're accessing from IPv4 address
    const hostname = window.location.hostname;
    if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
      // Check if it's a valid IPv4 address
      const ipv4Regex = /^(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)$/;
      if (ipv4Regex.test(hostname)) {
        // We're accessing from IPv4, use IPv4 for backend
        return `http://${hostname}:8081/api/smartbin`;
      }
    }
  }
  
  // Default to localhost
  return 'http://localhost:8081/api/smartbin';
};

const API_BASE_URL = getApiBaseUrl();

// Log the API base URL for debugging
console.log('API Base URL:', API_BASE_URL);

// Types matching backend DTOs
export interface BinData {
  id: number;
  code: string;
  name: string;
  level: number;
  status: 'ACTIVE' | 'WARNING' | 'FULL' | 'OFFLINE';
  online: boolean;
  estimatedDays: number | null;
  latitude?: number;
  longitude?: number;
  lastEmptied?: string;
  nextScheduledEmpty?: string;
  updatedAt: string;
  areaName: string;
  areaId: number;
}

export interface AreaData {
  id: number;
  name: string;
  description: string;
  binCount?: number;
}

export interface StatsData {
  totalBins: number;
  fullBins: number;
  nearFullBins: number;
  offlineBins: number;
  activeBins: number;
  averageLevel: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  total?: number;
}

class ApiService {
  private async fetchApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const authHeaders = authService.getAuthHeader();
      console.log(`API Call: ${endpoint}`, { authHeaders });
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders,
          ...options?.headers,
        },
        ...options,
      });

      console.log(`API Response: ${endpoint}`, { status: response.status, ok: response.ok });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired or invalid, redirect to login
          authService.logout();
          window.location.reload();
          throw new Error('Authentication required');
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error(`API Error for ${endpoint}:`, error);
      throw error;
    }
  }

  // Health check
  async healthCheck(): Promise<{ health: string; service: string }> {
    return this.fetchApi('/health');
  }

  // Get statistics
  async getStats(): Promise<ApiResponse<StatsData>> {
    return this.fetchApi('/stats');
  }

  // Get all areas
  async getAreas(): Promise<ApiResponse<AreaData[]>> {
    return this.fetchApi('/areas');
  }

  // Get all bins
  async getBins(): Promise<ApiResponse<BinData[]>> {
    return this.fetchApi('/bins');
  }

  // Search bins with filters
  async searchBins(params: {
    q?: string;
    area?: number;
    status?: string;
    levelMin?: number;
    levelMax?: number;
    page?: number;
    limit?: number;
  }): Promise<ApiResponse<BinData[]>> {
    const searchParams = new URLSearchParams();
    
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, value.toString());
      }
    });

    const queryString = searchParams.toString();
    const endpoint = queryString ? `/bins/search?${queryString}` : '/bins/search';
    
    return this.fetchApi(endpoint);
  }

  // Get specific bin
  async getBin(id: number): Promise<ApiResponse<BinData>> {
    return this.fetchApi(`/bins/${id}`);
  }

  // Create new bin
  async createBin(binData: Partial<BinData>): Promise<ApiResponse<BinData>> {
    return this.fetchApi('/bins', {
      method: 'POST',
      body: JSON.stringify(binData),
    });
  }

  // Update bin
  async updateBin(id: number, binData: Partial<BinData>): Promise<ApiResponse<BinData>> {
    return this.fetchApi(`/bins/${id}`, {
      method: 'PUT',
      body: JSON.stringify(binData),
    });
  }

  // Update bin level
  async updateBinLevel(id: number, level: number): Promise<ApiResponse<BinData>> {
    return this.fetchApi(`/bins/${id}/level`, {
      method: 'PUT',
      body: JSON.stringify({ level }),
    });
  }

  // Mark bin as emptied
  async markBinAsEmptied(id: number): Promise<ApiResponse<BinData>> {
    return this.fetchApi(`/bins/${id}/empty`, {
      method: 'PUT',
    });
  }

  // Delete bin
  async deleteBin(id: number): Promise<ApiResponse<void>> {
    return this.fetchApi(`/bins/${id}`, {
      method: 'DELETE',
    });
  }

  // Create area
  async createArea(areaData: Partial<AreaData>): Promise<ApiResponse<AreaData>> {
    return this.fetchApi('/areas', {
      method: 'POST',
      body: JSON.stringify(areaData),
    });
  }

  // Get current API base URL (for debugging)
  getApiBaseUrl(): string {
    return API_BASE_URL;
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
