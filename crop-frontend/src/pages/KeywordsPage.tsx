import { useState, useEffect } from 'react';
import { Keyword, projectsAPI, keywordsAPI } from '../lib/api';

interface Props {
  projectId: number;
}

export default function KeywordsPage({ projectId }: Props) {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    loadKeywords();
  }, [projectId]);

  const loadKeywords = async () => {
    try {
      const response = await projectsAPI.getKeywords(projectId);
      setKeywords(response.data);
    } catch (error) {
      console.error('Error loading keywords:', error);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyword.trim()) return;

    setLoading(true);
    try {
      await keywordsAPI.add(projectId, newKeyword.trim());
      setNewKeyword('');
      loadKeywords();
    } catch (error) {
      console.error('Error adding keyword:', error);
      alert('Failed to add keyword');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await keywordsAPI.delete(id);
      loadKeywords();
    } catch (error) {
      console.error('Error deleting keyword:', error);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const project = await projectsAPI.get(projectId);
      await keywordsAPI.generate(projectId, project.data.topic, 10);
      loadKeywords();
    } catch (error) {
      console.error('Error generating keywords:', error);
      alert('Failed to generate keywords. Make sure Ollama is running.');
    } finally {
      setGenerating(false);
    }
  };

  const aiKeywords = keywords.filter((k) => k.ai_generated);
  const manualKeywords = keywords.filter((k) => !k.ai_generated);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Keywords</h2>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
        >
          {generating ? 'Generating...' : '✨ Generate AI Keywords'}
        </button>
      </div>

      <form onSubmit={handleAdd} className="mb-6 flex gap-2">
        <input
          type="text"
          value={newKeyword}
          onChange={(e) => setNewKeyword(e.target.value)}
          placeholder="Add custom keyword..."
          className="flex-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
        />
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#764ba2] transition-colors disabled:opacity-50"
        >
          Add
        </button>
      </form>

      {aiKeywords.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-purple-700">
            AI Generated Keywords ({aiKeywords.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {aiKeywords.map((keyword) => (
              <div
                key={keyword.id}
                className="px-4 py-2 bg-purple-100 text-purple-800 rounded-full flex items-center gap-2"
              >
                <span>✨ {keyword.keyword}</span>
                <button
                  onClick={() => handleDelete(keyword.id)}
                  className="text-purple-600 hover:text-purple-900"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {manualKeywords.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3 text-gray-700">
            Custom Keywords ({manualKeywords.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {manualKeywords.map((keyword) => (
              <div
                key={keyword.id}
                className="px-4 py-2 bg-gray-100 text-gray-800 rounded-full flex items-center gap-2"
              >
                <span>{keyword.keyword}</span>
                <button
                  onClick={() => handleDelete(keyword.id)}
                  className="text-gray-600 hover:text-gray-900"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {keywords.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-xl">No keywords yet</p>
          <p className="mt-2">Add custom keywords or generate them with AI</p>
        </div>
      )}
    </div>
  );
}
