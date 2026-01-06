import axios from 'axios';

const API_BASE = '/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Project {
  id: number;
  name: string;
  topic: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface Keyword {
  id: number;
  keyword: string;
  ai_generated: boolean;
  created_at: string;
}

export interface SearchResult {
  id: number;
  url: string;
  title?: string;
  snippet?: string;
  domain?: string;
  status: string;
  created_at: string;
}

export interface Scholar {
  id: number;
  name: string;
  email?: string;
  affiliation?: string;
  department?: string;
  research_interests?: string[];
  source_url?: string;
  status: string;
  created_at: string;
}

export interface ProjectStats {
  total_keywords: number;
  total_searches: number;
  total_scholars: number;
  approved_scholars: number;
  pending_scholars: number;
  rejected_scholars: number;
}

// Projects API
export const projectsAPI = {
  create: (data: { name: string; topic: string; description?: string }) =>
    api.post<Project>('/projects/create', data),
  list: () => api.get<Project[]>('/projects/'),
  get: (id: number) => api.get<Project>(`/projects/${id}`),
  delete: (id: number) => api.delete(`/projects/${id}`),
  getKeywords: (id: number) => api.get<Keyword[]>(`/projects/${id}/keywords`),
};

// Keywords API
export const keywordsAPI = {
  add: (projectId: number, keyword: string) =>
    api.post<Keyword>(`/keywords/${projectId}/add`, { keyword, ai_generated: false }),
  generate: (projectId: number, topic: string, count: number = 10) =>
    api.post<Keyword[]>(`/keywords/${projectId}/generate`, { topic, count }),
  delete: (id: number) => api.delete(`/keywords/${id}`),
};

// Search API
export const searchAPI = {
  web: (data: { project_id: number; keywords: string[]; domain?: string; max_results?: number }) =>
    api.post<SearchResult[]>('/search/web', data),
  getResults: (projectId: number) => api.get<SearchResult[]>(`/search/${projectId}/results`),
  deleteResult: (id: number) => api.delete(`/search/results/${id}`),
};

// Crawl API
export const crawlAPI = {
  url: (url: string, extract_scholars: boolean = true) =>
    api.post('/crawl/url', { url, extract_scholars }),
  searchResult: (resultId: number) =>
    api.post(`/crawl/search-result/${resultId}/crawl`),
  getScholars: (projectId: number) => api.get<Scholar[]>(`/crawl/${projectId}/scholars`),
  updateStatus: (scholarId: number, status: string) =>
    api.patch(`/crawl/scholars/${scholarId}/status`, null, { params: { status } }),
};

// Analytics API
export const analyticsAPI = {
  getStats: (projectId: number) => api.get<ProjectStats>(`/analytics/${projectId}/stats`),
  export: (projectId: number) => api.get(`/analytics/export/${projectId}`),
};

export default api;
