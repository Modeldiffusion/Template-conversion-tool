import { useState, useEffect } from 'react';
import { Scholar, crawlAPI } from '../lib/api';

interface Props {
  projectId: number;
}

export default function ScholarsPage({ projectId }: Props) {
  const [scholars, setScholars] = useState<Scholar[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  useEffect(() => {
    loadScholars();
  }, [projectId]);

  const loadScholars = async () => {
    try {
      const response = await crawlAPI.getScholars(projectId);
      setScholars(response.data);
    } catch (error) {
      console.error('Error loading scholars:', error);
    }
  };

  const handleUpdateStatus = async (scholarId: number, status: string) => {
    try {
      await crawlAPI.updateStatus(scholarId, status);
      loadScholars();
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const filteredScholars =
    filter === 'all' ? scholars : scholars.filter((s) => s.status === filter);

  const counts = {
    all: scholars.length,
    pending: scholars.filter((s) => s.status === 'pending').length,
    approved: scholars.filter((s) => s.status === 'approved').length,
    rejected: scholars.filter((s) => s.status === 'rejected').length,
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Scholars</h2>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === f
                ? 'bg-[#667eea] text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </button>
        ))}
      </div>

      {filteredScholars.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-xl">No scholars found</p>
          <p className="mt-2">
            {filter === 'all'
              ? 'Crawl search results to extract scholar information'
              : `No ${filter} scholars`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredScholars.map((scholar) => (
            <div key={scholar.id} className="p-6 border rounded-lg bg-white shadow-sm">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800">{scholar.name}</h3>
                  {scholar.email && (
                    <p className="text-blue-600 mt-1">
                      <a href={`mailto:${scholar.email}`}>{scholar.email}</a>
                    </p>
                  )}
                  {scholar.affiliation && (
                    <p className="text-gray-600 mt-1">🏛️ {scholar.affiliation}</p>
                  )}
                  {scholar.department && (
                    <p className="text-gray-600">🎓 {scholar.department}</p>
                  )}
                  {scholar.research_interests && scholar.research_interests.length > 0 && (
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">Research Interests:</p>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {scholar.research_interests.map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded"
                          >
                            {interest}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {scholar.source_url && (
                    <p className="text-xs text-gray-400 mt-2">
                      Source:{' '}
                      <a
                        href={scholar.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {scholar.source_url}
                      </a>
                    </p>
                  )}
                </div>
                <div className="ml-4">
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      scholar.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : scholar.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {scholar.status}
                  </span>
                  <div className="flex gap-2 mt-3">
                    {scholar.status !== 'approved' && (
                      <button
                        onClick={() => handleUpdateStatus(scholar.id, 'approved')}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                      >
                        ✓ Approve
                      </button>
                    )}
                    {scholar.status !== 'rejected' && (
                      <button
                        onClick={() => handleUpdateStatus(scholar.id, 'rejected')}
                        className="px-3 py-1 bg-red-600 text-white rounded text-sm hover:bg-red-700"
                      >
                        ✗ Reject
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
