'use client'

import { useState } from 'react'
import { Play, Loader, CheckCircle, XCircle } from 'lucide-react'

export default function ResearchRunnerPage() {
  const [isRunning, setIsRunning] = useState(false)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Research Runner</h1>
        <p className="mt-2 text-gray-600">
          Configure and execute automated research discovery
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration Panel */}
        <div className="lg:col-span-2 card">
          <h2 className="text-xl font-semibold mb-4">
            Configure Scraper Job
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Subject
              </label>
              <select className="input-field w-full">
                <option>Machine Learning</option>
                <option>Climate Change</option>
                <option>Quantum Computing</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Keywords
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" defaultChecked />
                  <span>deep learning</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" defaultChecked />
                  <span>neural networks</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span>computer vision</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Website Sources
              </label>
              <div className="space-y-2">
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" defaultChecked />
                  <span>arXiv.org</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" defaultChecked />
                  <span>IEEE Xplore</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span>Google Scholar</span>
                </label>
                <label className="flex items-center">
                  <input type="checkbox" className="mr-2" />
                  <span>Springer</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Max Articles per Website
                </label>
                <input
                  type="number"
                  className="input-field w-full"
                  defaultValue={50}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Years Filter
                </label>
                <select className="input-field w-full">
                  <option value="1">Last 1 year</option>
                  <option value="2">Last 2 years</option>
                  <option value="3" selected>Last 3 years</option>
                  <option value="5">Last 5 years</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => setIsRunning(true)}
              className="btn-primary flex items-center"
              disabled={isRunning}
            >
              {isRunning ? (
                <>
                  <Loader className="w-5 h-5 mr-2 animate-spin" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Start Scraper
                </>
              )}
            </button>
            <button className="btn-secondary">Save Configuration</button>
          </div>
        </div>

        {/* Job Status Panel */}
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Job Status</h2>

          <div className="space-y-4">
            <JobStatusItem
              name="ML Research - Jan 2025"
              status="completed"
              progress={100}
              articles={234}
            />
            <JobStatusItem
              name="Climate Studies"
              status="running"
              progress={67}
              articles={89}
            />
            <JobStatusItem
              name="Quantum Papers"
              status="queued"
              progress={0}
              articles={0}
            />
          </div>
        </div>
      </div>

      {/* Recent Jobs Table */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Scraper Jobs</h2>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Progress
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Articles
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Started
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <tr>
                <td className="px-6 py-4 whitespace-nowrap">
                  Machine Learning
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className="status-badge status-approved">
                    Completed
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">100%</td>
                <td className="px-6 py-4 whitespace-nowrap">234</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  2 hours ago
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function JobStatusItem({
  name,
  status,
  progress,
  articles,
}: {
  name: string
  status: 'queued' | 'running' | 'completed' | 'failed'
  progress: number
  articles: number
}) {
  const statusConfig = {
    queued: { icon: Loader, color: 'text-yellow-600', bgColor: 'bg-yellow-50' },
    running: { icon: Loader, color: 'text-blue-600', bgColor: 'bg-blue-50' },
    completed: { icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-50' },
    failed: { icon: XCircle, color: 'text-red-600', bgColor: 'bg-red-50' },
  }

  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <div className={`p-4 rounded-lg ${config.bgColor}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-center">
          <Icon
            className={`w-5 h-5 mr-2 ${config.color} ${
              status === 'running' ? 'animate-spin' : ''
            }`}
          />
          <div>
            <p className="font-medium text-gray-900">{name}</p>
            <p className="text-sm text-gray-600 mt-1">
              {articles} articles found
            </p>
          </div>
        </div>
      </div>

      {status !== 'queued' && (
        <div className="mt-3">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-gray-600">Progress</span>
            <span className={config.color}>{progress}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${config.color.replace('text', 'bg')}`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
