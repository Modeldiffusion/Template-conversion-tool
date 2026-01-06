import { useState, useEffect } from 'react';
import { SearchResult, Keyword, projectsAPI, searchAPI, crawlAPI } from '../lib/api';

interface Props {
  projectId: number;
}

export default function SearchPage({ projectId }: Props) {
  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [selectedKeywords, setSelectedKeywords] = useState<string[]>([]);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [domain, setDomain] = useState('.edu');
  const [maxResults, setMaxResults] = useState(10);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    loadKeywords();
    loadResults();
  }, [projectId]);

  const loadKeywords = async () => {
    try {
      const response = await projectsAPI.getKeywords(projectId);
      setKeywords(response.data);
    } catch (error) {
      console.error('Error loading keywords:', error);
    }
  };

  const loadResults = async () => {
    try {
      const response = await searchAPI.getResults(projectId);
      setResults(response.data);
    } catch (error) {
      console.error('Error loading results:', error);
    }
  };

  const handleSearch = async () => {
    if (selectedKeywords.length === 0) {
      alert('Please select at least one keyword');
      return;
    }

    setSearching(true);
    try {
      await searchAPI.web({
        project_id: projectId,
        keywords: selectedKeywords,
        domain,
        max_results: maxResults,
      });
      loadResults();
    } catch (error) {
      console.error('Error searching:', error);
      alert('Search failed. Make sure SERPER_API_KEY is configured.');
    } finally {
      setSearching(false);
    }
  };

  const handleCrawl = async (resultId: number) => {
    try {
      await crawlAPI.searchResult(resultId);
      alert('Crawl started! Check the Scholars tab in a moment.');
      loadResults();
    } catch (error) {
      console.error('Error crawling:', error);
      alert('Crawl failed');
    }
  };

  const toggleKeyword = (keyword: string) => {
    if (selectedKeywords.includes(keyword)) {
      setSelectedKeywords(selectedKeywords.filter((k) => k !== keyword));
    } else {
      setSelectedKeywords([...selectedKeywords, keyword]);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Web Search</h2>

      <div className="mb-6 p-6 bg-gray-50 rounded-lg">
        <h3 className="text-lg font-semibold mb-3">Select Keywords</h3>
        <div className="flex flex-wrap gap-2 mb-4">
          {keywords.map((keyword) => (
            <button
              key={keyword.id}
              onClick={() => toggleKeyword(keyword.keyword)}
              className={`px-4 py-2 rounded-full transition-colors ${
                selectedKeywords.includes(keyword.keyword)
                  ? 'bg-[#667eea] text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {keyword.keyword}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Domain Filter</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-4 py-2 border rounded-lg"
            >
              <option value=".edu">.edu (Universities)</option>
              <option value=".ac.uk">.ac.uk (UK Academic)</option>
              <option value="">All domains</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Max Results</label>
            <input
              type="number"
              value={maxResults}
              onChange={(e) => setMaxResults(Number(e.target.value))}
              min="1"
              max="50"
              className="w-full px-4 py-2 border rounded-lg"
            />
          </div>
        </div>

        <button
          onClick={handleSearch}
          disabled={searching || selectedKeywords.length === 0}
          className="w-full px-4 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#764ba2] transition-colors disabled:opacity-50"
        >
          {searching ? 'Searching...' : `🔍 Search (${selectedKeywords.length} keywords)`}
        </button>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-3">Search Results ({results.length})</h3>
        {results.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">No search results yet</p>
            <p className="mt-2">Run a search to find academic websites</p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((result) => (
              <div key={result.id} className="p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-semibold text-blue-600">
                      <a href={result.url} target="_blank" rel="noopener noreferrer">
                        {result.title || 'Untitled'}
                      </a>
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{result.snippet}</p>
                    <p className="text-xs text-gray-400 mt-2">{result.domain}</p>
                  </div>
                  <div className="ml-4 flex gap-2">
                    <button
                      onClick={() => handleCrawl(result.id)}
                      disabled={result.status === 'crawled'}
                      className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 text-sm"
                    >
                      {result.status === 'crawled' ? 'Crawled' : 'Crawl'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
