import { useState, useEffect } from 'react';
import ProjectsPage from './pages/ProjectsPage';
import KeywordsPage from './pages/KeywordsPage';
import SearchPage from './pages/SearchPage';
import ScholarsPage from './pages/ScholarsPage';
import AnalyticsPage from './pages/AnalyticsPage';
import { Project, projectsAPI } from './lib/api';

type TabType = 'projects' | 'keywords' | 'search' | 'scholars' | 'analytics';

function App() {
  const [activeTab, setActiveTab] = useState<TabType>('projects');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const response = await projectsAPI.list();
      setProjects(response.data);
      if (response.data.length > 0 && !selectedProject) {
        setSelectedProject(response.data[0]);
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  };

  const handleProjectCreated = (project: Project) => {
    setProjects([...projects, project]);
    setSelectedProject(project);
    setActiveTab('keywords');
  };

  const tabs = [
    { id: 'projects' as TabType, name: 'Projects', icon: '📁' },
    { id: 'keywords' as TabType, name: 'Keywords', icon: '🔑' },
    { id: 'search' as TabType, name: 'Search', icon: '🔍' },
    { id: 'scholars' as TabType, name: 'Scholars', icon: '👥' },
    { id: 'analytics' as TabType, name: 'Analytics', icon: '📊' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#667eea] to-[#764ba2] p-5">
      <div className="max-w-7xl mx-auto bg-white rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#667eea] to-[#764ba2] text-white p-8 text-center">
          <h1 className="text-4xl font-bold mb-2">CROP</h1>
          <p className="text-lg">Comprehensive Research Outreach Platform</p>
          {selectedProject && (
            <div className="mt-3 text-sm opacity-90">
              Current Project: <strong>{selectedProject.name}</strong>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="flex bg-gray-100 border-b-2 border-gray-300 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-6 py-4 font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-white text-[#667eea] border-b-3 border-[#667eea]'
                  : 'text-gray-600 hover:bg-gray-200 hover:text-[#667eea]'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-8">
          {activeTab === 'projects' && (
            <ProjectsPage
              projects={projects}
              onProjectCreated={handleProjectCreated}
              onProjectSelected={setSelectedProject}
              selectedProject={selectedProject}
              onProjectDeleted={loadProjects}
            />
          )}
          {activeTab === 'keywords' && selectedProject && (
            <KeywordsPage projectId={selectedProject.id} />
          )}
          {activeTab === 'search' && selectedProject && (
            <SearchPage projectId={selectedProject.id} />
          )}
          {activeTab === 'scholars' && selectedProject && (
            <ScholarsPage projectId={selectedProject.id} />
          )}
          {activeTab === 'analytics' && selectedProject && (
            <AnalyticsPage projectId={selectedProject.id} />
          )}
          {activeTab !== 'projects' && !selectedProject && (
            <div className="text-center py-12 text-gray-500">
              <p className="text-xl">Please select or create a project first</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
