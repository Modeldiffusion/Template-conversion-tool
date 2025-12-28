import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const createWebsiteSchema = z.object({
  url: z.string().url(),
  category: z.enum([
    'JOURNAL',
    'UNIVERSITY',
    'IEEE',
    'SPRINGER',
    'SCOPUS',
    'ARXIV',
    'GOOGLE_SCHOLAR',
    'RESEARCH_GATE',
    'OTHER',
  ]),
  approved: z.boolean().optional(),
  autoDiscovered: z.boolean().optional(),
  includeInSearch: z.boolean().optional(),
})

// GET all websites
export async function GET(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const approved = searchParams.get('approved')
      const category = searchParams.get('category')

      const where: any = {}
      if (approved !== null) {
        where.approved = approved === 'true'
      }
      if (category) {
        where.category = category
      }

      const websites = await prisma.website.findMany({
        where,
        include: {
          _count: {
            select: { articles: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ websites })
    } catch (error) {
      console.error('Error fetching websites:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// POST create website
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const data = createWebsiteSchema.parse(body)

      // Check if website already exists
      const existing = await prisma.website.findUnique({
        where: { url: data.url },
      })

      if (existing) {
        return NextResponse.json(
          { error: 'Website already exists' },
          { status: 400 }
        )
      }

      const website = await prisma.website.create({
        data: {
          url: data.url,
          category: data.category,
          approved: data.approved ?? false,
          autoDiscovered: data.autoDiscovered ?? false,
          includeInSearch: data.includeInSearch ?? true,
        },
      })

      return NextResponse.json({ website }, { status: 201 })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error creating website:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
