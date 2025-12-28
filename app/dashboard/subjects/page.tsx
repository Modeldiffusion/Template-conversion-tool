'use client'

import { useState } from 'react'
import { Plus, Edit2, Trash2, Sparkles } from 'lucide-react'

export default function SubjectsPage() {
  const [showModal, setShowModal] = useState(false)
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Subjects & Keywords
          </h1>
          <p className="mt-2 text-gray-600">
            Manage research subjects and AI-powered keyword suggestions
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="w-5 h-5 mr-2" />
          New Subject
        </button>
      </div>

      {/* Subjects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SubjectCard
          id="1"
          name="Machine Learning"
          description="Research on ML algorithms, deep learning, and neural networks"
          keywords={[
            'deep learning',
            'neural networks',
            'supervised learning',
            'reinforcement learning',
            'computer vision',
          ]}
          articleCount={234}
          onEdit={() => setSelectedSubject('1')}
        />
        <SubjectCard
          id="2"
          name="Climate Change"
          description="Studies on environmental impact, sustainability, and climate science"
          keywords={[
            'global warming',
            'carbon emissions',
            'renewable energy',
            'sustainability',
            'climate models',
          ]}
          articleCount={156}
          onEdit={() => setSelectedSubject('2')}
        />
        <SubjectCard
          id="3"
          name="Quantum Computing"
          description="Quantum algorithms, quantum cryptography, and quantum hardware"
          keywords={[
            'quantum algorithms',
            'qubit',
            'quantum entanglement',
            'quantum supremacy',
            'quantum cryptography',
          ]}
          articleCount={89}
          onEdit={() => setSelectedSubject('3')}
        />
      </div>

      {/* Create Subject Modal (placeholder) */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold mb-4">Create New Subject</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject Name
                </label>
                <input
                  type="text"
                  className="input-field w-full"
                  placeholder="e.g., Machine Learning"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  className="input-field w-full"
                  rows={3}
                  placeholder="Brief description of the research subject"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Keywords
                  </label>
                  <button className="text-sm text-primary-600 hover:text-primary-700 flex items-center">
                    <Sparkles className="w-4 h-4 mr-1" />
                    AI Suggest
                  </button>
                </div>
                <input
                  type="text"
                  className="input-field w-full"
                  placeholder="Enter keywords separated by commas"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button className="btn-primary">Create Subject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function SubjectCard({
  id,
  name,
  description,
  keywords,
  articleCount,
  onEdit,
}: {
  id: string
  name: string
  description: string
  keywords: string[]
  articleCount: number
  onEdit: () => void
}) {
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-xl font-semibold text-gray-900">{name}</h3>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="p-2 text-gray-600 hover:text-primary-600 hover:bg-primary-50 rounded transition-colors"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <p className="text-gray-600 mb-4">{description}</p>

      <div className="mb-4">
        <p className="text-sm font-medium text-gray-700 mb-2">Keywords:</p>
        <div className="flex flex-wrap gap-2">
          {keywords.map((keyword, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-sm"
            >
              {keyword}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{articleCount}</span>{' '}
          articles found
        </p>
      </div>
    </div>
  )
}
