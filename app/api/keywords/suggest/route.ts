import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const suggestSchema = z.object({
  subject: z.string().min(2),
})

// AI-powered keyword suggestions
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const { subject } = suggestSchema.parse(body)

      // This would integrate with OpenAI or similar service
      // For now, we'll return some mock suggestions
      const suggestions = generateKeywordSuggestions(subject)

      return NextResponse.json({ suggestions })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error suggesting keywords:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// Mock keyword generation (replace with OpenAI API)
function generateKeywordSuggestions(subject: string): string[] {
  const subjectLower = subject.toLowerCase()

  // Basic keyword expansion logic
  const baseKeywords = [
    subject,
    `${subject} research`,
    `${subject} study`,
    `${subject} analysis`,
    `${subject} applications`,
    `${subject} methods`,
    `recent ${subject}`,
    `advances in ${subject}`,
  ]

  // Add domain-specific suggestions based on common topics
  if (subjectLower.includes('machine learning') || subjectLower.includes('ai')) {
    baseKeywords.push(
      'deep learning',
      'neural networks',
      'artificial intelligence',
      'computer vision',
      'natural language processing'
    )
  } else if (subjectLower.includes('climate') || subjectLower.includes('environment')) {
    baseKeywords.push(
      'climate change',
      'sustainability',
      'renewable energy',
      'carbon emissions',
      'environmental science'
    )
  }

  return baseKeywords.slice(0, 10)
}
