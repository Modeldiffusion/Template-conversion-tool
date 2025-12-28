'use client'

import { Users, FileText, Mail, Send, TrendingUp, Clock } from 'lucide-react'

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-2 text-gray-600">
          Overview of your research automation platform
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Articles"
          value="1,234"
          icon={<FileText className="w-6 h-6" />}
          trend="+12.3%"
          trendUp={true}
        />
        <StatCard
          title="Authors Contacted"
          value="456"
          icon={<Users className="w-6 h-6" />}
          trend="+8.1%"
          trendUp={true}
        />
        <StatCard
          title="Valid Emails"
          value="78%"
          icon={<Mail className="w-6 h-6" />}
          trend="+3.2%"
          trendUp={true}
        />
        <StatCard
          title="Response Rate"
          value="15.7%"
          icon={<Send className="w-6 h-6" />}
          trend="+1.4%"
          trendUp={true}
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Scraper Jobs</h2>
          <div className="space-y-3">
            <ActivityItem
              title="Machine Learning Research"
              status="Completed"
              time="2 hours ago"
              statusColor="green"
            />
            <ActivityItem
              title="Climate Change Studies"
              status="Running"
              time="Started 30 min ago"
              statusColor="blue"
            />
            <ActivityItem
              title="AI Ethics Papers"
              status="Queued"
              time="Queued 5 min ago"
              statusColor="yellow"
            />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Recent Outreach</h2>
          <div className="space-y-3">
            <ActivityItem
              title="Conference CFP - AI Track"
              status="Sent to 45 authors"
              time="1 day ago"
              statusColor="green"
            />
            <ActivityItem
              title="Workshop Invitation"
              status="Pending Review"
              time="2 days ago"
              statusColor="yellow"
            />
            <ActivityItem
              title="Collaboration Request"
              status="12 responses"
              time="3 days ago"
              statusColor="green"
            />
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <ActionButton
            title="New Subject"
            description="Create a new research subject"
            href="/dashboard/subjects"
          />
          <ActionButton
            title="Run Scraper"
            description="Start a new research run"
            href="/dashboard/research"
          />
          <ActionButton
            title="Validate Emails"
            description="Verify author emails"
            href="/dashboard/validation"
          />
          <ActionButton
            title="Send Outreach"
            description="Create email campaign"
            href="/dashboard/outreach"
          />
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon,
  trend,
  trendUp,
}: {
  title: string
  value: string
  icon: React.ReactNode
  trend: string
  trendUp: boolean
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600">{title}</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <div className="p-3 bg-primary-50 rounded-lg text-primary-600">
          {icon}
        </div>
      </div>
      <div className="mt-4 flex items-center text-sm">
        <TrendingUp
          className={`w-4 h-4 mr-1 ${trendUp ? 'text-green-600' : 'text-red-600'}`}
        />
        <span className={trendUp ? 'text-green-600' : 'text-red-600'}>
          {trend}
        </span>
        <span className="ml-2 text-gray-500">from last month</span>
      </div>
    </div>
  )
}

function ActivityItem({
  title,
  status,
  time,
  statusColor,
}: {
  title: string
  status: string
  time: string
  statusColor: 'green' | 'blue' | 'yellow' | 'red'
}) {
  const colorClasses = {
    green: 'bg-green-100 text-green-800',
    blue: 'bg-blue-100 text-blue-800',
    yellow: 'bg-yellow-100 text-yellow-800',
    red: 'bg-red-100 text-red-800',
  }

  return (
    <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
      <div className="flex-1">
        <p className="font-medium text-gray-900">{title}</p>
        <div className="flex items-center mt-1 text-sm text-gray-500">
          <Clock className="w-4 h-4 mr-1" />
          {time}
        </div>
      </div>
      <span className={`status-badge ${colorClasses[statusColor]}`}>
        {status}
      </span>
    </div>
  )
}

function ActionButton({
  title,
  description,
  href,
}: {
  title: string
  description: string
  href: string
}) {
  return (
    <a
      href={href}
      className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:shadow-md transition-all cursor-pointer"
    >
      <h3 className="font-semibold text-gray-900">{title}</h3>
      <p className="mt-1 text-sm text-gray-600">{description}</p>
    </a>
  )
}
