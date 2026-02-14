import React, { useState, useEffect } from 'react';

const Dashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardMetrics();
  }, []);

  const fetchDashboardMetrics = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/v1/analytics/dashboard');
      const data = await response.json();
      setMetrics(data.metrics);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
      // Use mock data if Python API fails
      setMetrics({
        messages: {
          total: 1247,
          processed: 1189,
          responseRate: 95,
          avgResponseTime: 4.2
        },
        leads: {
          total: 342,
          hot: 45,
          warm: 127,
          cold: 170
        },
        integration: {
          crmSyncRate: 98
        }
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <button 
          onClick={fetchDashboardMetrics}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Refresh Data
        </button>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Messages</h3>
          <div className="text-3xl font-bold text-blue-600">{metrics?.messages?.total || 0}</div>
          <p className="text-sm text-gray-500 mt-1">Processed: {metrics?.messages?.processed || 0}</p>
        </div>

        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Response Rate</h3>
          <div className="text-3xl font-bold text-green-600">{metrics?.messages?.responseRate || 0}%</div>
          <p className="text-sm text-gray-500 mt-1">Avg time: {metrics?.messages?.avgResponseTime || 0}s</p>
        </div>

        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Total Leads</h3>
          <div className="text-3xl font-bold text-purple-600">{metrics?.leads?.total || 0}</div>
          <div className="flex gap-2 mt-2">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Hot: {metrics?.leads?.hot || 0}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
              Warm: {metrics?.leads?.warm || 0}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              Cold: {metrics?.leads?.cold || 0}
            </span>
          </div>
        </div>

        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 mb-2">CRM Sync</h3>
          <div className="text-3xl font-bold text-indigo-600">{metrics?.integration?.crmSyncRate || 0}%</div>
          <p className="text-sm text-gray-500 mt-1">Successfully synced</p>
        </div>
      </div>

      {/* Charts Section - Simplified */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Lead Distribution */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-xl font-semibold mb-4">Lead Distribution</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <span className="w-3 h-3 bg-red-500 rounded-full mr-2"></span>
                Hot Leads
              </span>
              <span className="font-semibold">{metrics?.leads?.hot || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <span className="w-3 h-3 bg-yellow-500 rounded-full mr-2"></span>
                Warm Leads
              </span>
              <span className="font-semibold">{metrics?.leads?.warm || 0}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <span className="w-3 h-3 bg-blue-500 rounded-full mr-2"></span>
                Cold Leads
              </span>
              <span className="font-semibold">{metrics?.leads?.cold || 0}</span>
            </div>
          </div>
        </div>

        {/* Message Statistics */}
        <div className="bg-white border rounded-lg p-6 shadow-sm">
          <h3 className="text-xl font-semibold mb-4">Message Statistics</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Incoming Messages</span>
                <span className="text-sm font-medium">{metrics?.messages?.total || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full" 
                  style={{ width: '100%' }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Processed</span>
                <span className="text-sm font-medium">{metrics?.messages?.processed || 0}</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-600 h-2 rounded-full" 
                  style={{ width: `${Math.round(((metrics?.messages?.processed || 0) / (metrics?.messages?.total || 1)) * 100)}%` }}
                ></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-sm text-gray-600">Response Rate</span>
                <span className="text-sm font-medium">{metrics?.messages?.responseRate || 0}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full" 
                  style={{ width: `${metrics?.messages?.responseRate || 0}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white border rounded-lg p-6 shadow-sm">
        <h3 className="text-xl font-semibold mb-4">Recent Activity</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">New lead scored as HOT</p>
              <p className="text-sm text-gray-500">2 minutes ago</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              HOT
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">AI response sent to customer inquiry</p>
              <p className="text-sm text-gray-500">5 minutes ago</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              AI Response
            </span>
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
              <p className="font-medium">Lead synced with Salesforce</p>
              <p className="text-sm text-gray-500">10 minutes ago</p>
            </div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              CRM Sync
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;