'use client'

import { useState } from 'react'
import { Search, Filter, Download, Mail, CheckSquare } from 'lucide-react'

export default function ResultsPage() {
  const [selectedArticles, setSelectedArticles] = useState<string[]>([])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Research Results</h1>
          <p className="mt-2 text-gray-600">
            Review, approve, and manage discovered articles
          </p>
        </div>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center">
            <Download className="w-5 h-5 mr-2" />
            Export
          </button>
          <button className="btn-primary flex items-center">
            <Mail className="w-5 h-5 mr-2" />
            Send to Outreach
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="card">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search articles..."
                className="input-field w-full pl-10"
              />
            </div>
          </div>

          <select className="input-field">
            <option>All Subjects</option>
            <option>Machine Learning</option>
            <option>Climate Change</option>
          </select>

          <select className="input-field">
            <option>All Status</option>
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>

          <button className="btn-secondary flex items-center">
            <Filter className="w-5 h-5 mr-2" />
            More Filters
          </button>
        </div>

        {/* Bulk Actions */}
        {selectedArticles.length > 0 && (
          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {selectedArticles.length} articles selected
            </p>
            <div className="flex gap-3">
              <button className="btn-secondary text-sm">Approve</button>
              <button className="btn-danger text-sm">Reject</button>
              <button className="btn-secondary text-sm">Validate Emails</button>
            </div>
          </div>
        )}
      </div>

      {/* Results Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input type="checkbox" className="rounded" />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Article
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Authors
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              <ArticleRow
                id="1"
                title="Deep Learning Approaches for Climate Prediction"
                authors={['Dr. Sarah Chen', 'Prof. John Smith']}
                source="arXiv"
                date="2024-12-15"
                status="pending"
                emails={['sarah.chen@university.edu', 'j.smith@research.org']}
              />
              <ArticleRow
                id="2"
                title="Quantum Neural Networks: A Comprehensive Survey"
                authors={['Dr. Michael Brown']}
                source="IEEE Xplore"
                date="2024-11-28"
                status="approved"
                emails={['m.brown@mit.edu']}
              />
              <ArticleRow
                id="3"
                title="Sustainable AI: Reducing Carbon Footprint in ML"
                authors={['Dr. Emily Johnson', 'Dr. David Lee', 'Dr. Lisa Wang']}
                source="Springer"
                date="2024-10-05"
                status="pending"
                emails={['emily.j@stanford.edu', 'd.lee@berkeley.edu', 'l.wang@cmu.edu']}
              />
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-6 py-4 border-t flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing 1 to 3 of 234 results
          </p>
          <div className="flex gap-2">
            <button className="px-3 py-1 border rounded hover:bg-gray-50">
              Previous
            </button>
            <button className="px-3 py-1 bg-primary-600 text-white rounded">
              1
            </button>
            <button className="px-3 py-1 border rounded hover:bg-gray-50">
              2
            </button>
            <button className="px-3 py-1 border rounded hover:bg-gray-50">
              3
            </button>
            <button className="px-3 py-1 border rounded hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ArticleRow({
  id,
  title,
  authors,
  source,
  date,
  status,
  emails,
}: {
  id: string
  title: string
  authors: string[]
  source: string
  date: string
  status: 'pending' | 'approved' | 'rejected'
  emails: string[]
}) {
  const statusConfig = {
    pending: 'status-pending',
    approved: 'status-approved',
    rejected: 'status-rejected',
  }

  return (
    <tr className="hover:bg-gray-50">
      <td className="px-6 py-4">
        <input type="checkbox" className="rounded" />
      </td>
      <td className="px-6 py-4">
        <div className="max-w-md">
          <p className="font-medium text-gray-900">{title}</p>
          <p className="text-sm text-gray-500 mt-1">
            Keywords: deep learning, climate, neural networks
          </p>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="max-w-xs">
          {authors.map((author, i) => (
            <div key={i} className="text-sm">
              <span className="text-gray-900">{author}</span>
              <br />
              <span className="text-gray-500">{emails[i]}</span>
            </div>
          ))}
        </div>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
        {source}
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
        {date}
      </td>
      <td className="px-6 py-4 whitespace-nowrap">
        <span className={`status-badge ${statusConfig[status]}`}>
          {status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
      </td>
      <td className="px-6 py-4 whitespace-nowrap text-sm">
        <div className="flex gap-2">
          <button className="text-primary-600 hover:text-primary-900">
            View
          </button>
          <button className="text-green-600 hover:text-green-900">
            Approve
          </button>
          <button className="text-red-600 hover:text-red-900">
            Reject
          </button>
        </div>
      </td>
    </tr>
  )
}
