import { useState } from 'react';
import { Project, projectsAPI } from '../lib/api';

interface Props {
  projects: Project[];
  onProjectCreated: (project: Project) => void;
  onProjectSelected: (project: Project) => void;
  selectedProject: Project | null;
  onProjectDeleted: () => void;
}

export default function ProjectsPage({
  projects,
  onProjectCreated,
  onProjectSelected,
  selectedProject,
  onProjectDeleted,
}: Props) {
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await projectsAPI.create({ name, topic, description });
      onProjectCreated(response.data);
      setName('');
      setTopic('');
      setDescription('');
      setIsCreating(false);
    } catch (error) {
      console.error('Error creating project:', error);
      alert('Failed to create project');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this project?')) return;

    try {
      await projectsAPI.delete(id);
      onProjectDeleted();
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete project');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Projects</h2>
        <button
          onClick={() => setIsCreating(!isCreating)}
          className="px-4 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#764ba2] transition-colors"
        >
          {isCreating ? 'Cancel' : '+ New Project'}
        </button>
      </div>

      {isCreating && (
        <form onSubmit={handleCreate} className="mb-6 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-xl font-semibold mb-4">Create New Project</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Project Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                placeholder="e.g., AI Conference 2026"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Research Topic *</label>
              <input
                type="text"
                required
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                placeholder="e.g., Artificial Intelligence, Machine Learning"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#667eea] focus:border-transparent"
                rows={3}
                placeholder="Optional project description"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full px-4 py-2 bg-[#667eea] text-white rounded-lg hover:bg-[#764ba2] transition-colors disabled:opacity-50"
            >
              {loading ? 'Creating...' : 'Create Project (AI will generate keywords)'}
            </button>
          </div>
        </form>
      )}

      <div className="grid gap-4">
        {projects.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p className="text-xl">No projects yet</p>
            <p className="mt-2">Create your first project to get started</p>
          </div>
        ) : (
          projects.map((project) => (
            <div
              key={project.id}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all ${
                selectedProject?.id === project.id
                  ? 'border-[#667eea] bg-blue-50'
                  : 'border-gray-200 hover:border-[#667eea] hover:bg-gray-50'
              }`}
              onClick={() => onProjectSelected(project)}
            >
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold text-gray-800">{project.name}</h3>
                  <p className="text-gray-600 mt-1">Topic: {project.topic}</p>
                  {project.description && (
                    <p className="text-gray-500 mt-2 text-sm">{project.description}</p>
                  )}
                  <p className="text-gray-400 text-xs mt-3">
                    Created: {new Date(project.created_at).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(project.id);
                  }}
                  className="ml-4 px-3 py-1 text-red-600 hover:bg-red-50 rounded transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
