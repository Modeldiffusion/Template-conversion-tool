import { useState, useEffect } from 'react';
import { ProjectStats, analyticsAPI } from '../lib/api';

interface Props {
  projectId: number;
}

export default function AnalyticsPage({ projectId }: Props) {
  const [stats, setStats] = useState<ProjectStats | null>(null);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadStats();
  }, [projectId]);

  const loadStats = async () => {
    try {
      const response = await analyticsAPI.getStats(projectId);
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const response = await analyticsAPI.export(projectId);
      const data = response.data;

      // Convert to CSV
      const headers = ['Name', 'Email', 'Affiliation', 'Department', 'Research Interests', 'Source URL'];
      const rows = data.scholars.map((s: any) => [
        s.name,
        s.email,
        s.affiliation,
        s.department,
        s.research_interests,
        s.source_url,
      ]);

      const csv = [headers, ...rows].map((row) => row.join(',')).join('\n');

      // Download CSV
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `scholars-export-${Date.now()}.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting:', error);
      alert('Export failed');
    } finally {
      setExporting(false);
    }
  };

  if (!stats) {
    return <div className="text-center py-12">Loading...</div>;
  }

  const statCards = [
    { label: 'Total Keywords', value: stats.total_keywords, color: 'blue', icon: '🔑' },
    { label: 'Search Results', value: stats.total_searches, color: 'purple', icon: '🔍' },
    { label: 'Total Scholars', value: stats.total_scholars, color: 'green', icon: '👥' },
    { label: 'Approved', value: stats.approved_scholars, color: 'green', icon: '✓' },
    { label: 'Pending', value: stats.pending_scholars, color: 'yellow', icon: '⏳' },
    { label: 'Rejected', value: stats.rejected_scholars, color: 'red', icon: '✗' },
  ];

  const approvalRate =
    stats.total_scholars > 0
      ? ((stats.approved_scholars / stats.total_scholars) * 100).toFixed(1)
      : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Analytics</h2>
        <button
          onClick={handleExport}
          disabled={exporting || stats.approved_scholars === 0}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
        >
          {exporting ? 'Exporting...' : '📥 Export Approved Scholars'}
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
        {statCards.map((stat) => (
          <div
            key={stat.label}
            className={`p-6 rounded-lg shadow-md bg-${stat.color}-50 border-l-4 border-${stat.color}-500`}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm font-medium">{stat.label}</p>
                <p className="text-3xl font-bold text-gray-800 mt-2">{stat.value}</p>
              </div>
              <div className="text-4xl">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Approval Rate */}
      <div className="p-6 bg-gradient-to-r from-[#667eea] to-[#764ba2] rounded-lg text-white mb-6">
        <h3 className="text-xl font-semibold mb-2">Approval Rate</h3>
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-bold">{approvalRate}%</span>
          <span className="text-lg">
            ({stats.approved_scholars} of {stats.total_scholars} scholars approved)
          </span>
        </div>
      </div>

      {/* Progress Bars */}
      <div className="space-y-4">
        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">Approved</span>
            <span className="text-sm text-gray-600">{stats.approved_scholars}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all"
              style={{
                width: `${stats.total_scholars > 0 ? (stats.approved_scholars / stats.total_scholars) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">Pending</span>
            <span className="text-sm text-gray-600">{stats.pending_scholars}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-yellow-500 h-3 rounded-full transition-all"
              style={{
                width: `${stats.total_scholars > 0 ? (stats.pending_scholars / stats.total_scholars) * 100 : 0}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">Rejected</span>
            <span className="text-sm text-gray-600">{stats.rejected_scholars}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-red-600 h-3 rounded-full transition-all"
              style={{
                width: `${stats.total_scholars > 0 ? (stats.rejected_scholars / stats.total_scholars) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
