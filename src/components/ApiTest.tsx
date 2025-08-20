import React, { useState } from 'react';
import { apiService } from '../services/api';

const ApiTest: React.FC = () => {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runTests = async () => {
    setLoading(true);
    setTestResults([]);
    
    try {
      // Test 1: Health Check
      addResult('🔄 Testing health check...');
      const health = await apiService.healthCheck();
      addResult(`✅ Health check: ${health.health} - ${health.service}`);
      
      // Test 2: Get Stats
      addResult('🔄 Testing stats endpoint...');
      const stats = await apiService.getStats();
      if (stats.success) {
        addResult(`✅ Stats: ${stats.data.totalBins} bins, ${stats.data.fullBins} full, ${stats.data.nearFullBins} warning`);
      } else {
        addResult('❌ Stats failed');
      }
      
      // Test 3: Get Areas
      addResult('🔄 Testing areas endpoint...');
      const areas = await apiService.getAreas();
      if (areas.success) {
        addResult(`✅ Areas: Found ${areas.data.length} areas`);
      } else {
        addResult('❌ Areas failed');
      }
      
      // Test 4: Get Bins
      addResult('🔄 Testing bins endpoint...');
      const bins = await apiService.getBins();
      if (bins.success) {
        addResult(`✅ Bins: Found ${bins.data.length} bins`);
      } else {
        addResult('❌ Bins failed');
      }
      
      // Test 5: Search Bins
      addResult('🔄 Testing search endpoint...');
      const search = await apiService.searchBins({ q: 'Nguyễn' });
      if (search.success) {
        addResult(`✅ Search: Found ${search.data.length} bins matching "Nguyễn"`);
      } else {
        addResult('❌ Search failed');
      }
      
      addResult('🎉 All tests completed!');
      
    } catch (error) {
      addResult(`❌ Test failed: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold mb-4">API Integration Test</h2>
        
        <button
          onClick={runTests}
          disabled={loading}
          className={`px-6 py-3 rounded-lg font-medium ${
            loading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-blue-500 hover:bg-blue-600'
          } text-white transition-colors`}
        >
          {loading ? 'Testing...' : 'Run API Tests'}
        </button>
        
        {testResults.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold mb-3">Test Results:</h3>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-96 overflow-y-auto">
              {testResults.map((result, index) => (
                <div key={index} className="mb-1">
                  {result}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApiTest;
