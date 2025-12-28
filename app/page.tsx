import Link from 'next/link'
import { BookOpen, Mail, Search, Globe, CheckCircle, Send } from 'lucide-react'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-primary-600">
              Academic Research Automation Platform
            </h1>
            <Link href="/auth/login" className="btn-primary">
              Login
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
            Streamline Your Academic Outreach
          </h2>
          <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
            Automate research discovery, author contact extraction, email validation,
            and conference outreach — all in one platform.
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link href="/dashboard" className="btn-secondary text-lg px-8 py-3">
              View Demo
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<BookOpen className="h-8 w-8 text-primary-600" />}
            title="Subject & Keywords Manager"
            description="AI-powered keyword suggestions to optimize your research discovery process."
          />
          <FeatureCard
            icon={<Globe className="h-8 w-8 text-primary-600" />}
            title="Website Library"
            description="Auto-discover and manage academic sources from journals, universities, and databases."
          />
          <FeatureCard
            icon={<Search className="h-8 w-8 text-primary-600" />}
            title="Research Runner"
            description="Automated scraping engine to extract articles, authors, and contact information."
          />
          <FeatureCard
            icon={<CheckCircle className="h-8 w-8 text-primary-600" />}
            title="Email Validation"
            description="Multi-stage validation with SMTP ping, MX records, and domain verification."
          />
          <FeatureCard
            icon={<Mail className="h-8 w-8 text-primary-600" />}
            title="Outreach Manager"
            description="Auto-draft personalized emails with template system and tracking."
          />
          <FeatureCard
            icon={<Send className="h-8 w-8 text-primary-600" />}
            title="Campaign Tracking"
            description="Monitor delivery, opens, clicks, bounces, and replies in real-time."
          />
        </div>

        {/* Stats Section */}
        <div className="bg-primary-600 rounded-2xl p-8 text-white">
          <div className="grid md:grid-cols-4 gap-8 text-center">
            <StatCard number="80%" label="Less Manual Work" />
            <StatCard number="92%" label="Contact Accuracy" />
            <StatCard number="75%" label="Valid Emails" />
            <StatCard number="48hrs" label="Campaign Launch" />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-400">
            © 2025 Academic Research Automation Platform. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div className="card hover:shadow-lg transition-shadow">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  )
}

function StatCard({ number, label }: { number: string; label: string }) {
  return (
    <div>
      <div className="text-4xl font-bold mb-2">{number}</div>
      <div className="text-primary-100">{label}</div>
    </div>
  )
}
