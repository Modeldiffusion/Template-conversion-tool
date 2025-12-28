import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const updateStatusSchema = z.object({
  articleIds: z.array(z.string()),
  status: z.enum(['PENDING', 'EXTRACTED', 'APPROVED', 'REJECTED', 'OUTREACH']),
})

// GET all articles
export async function GET(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const status = searchParams.get('status')
      const subjectId = searchParams.get('subjectId')
      const page = parseInt(searchParams.get('page') || '1')
      const limit = parseInt(searchParams.get('limit') || '50')

      const where: any = {}
      if (status) {
        where.extractionStatus = status
      }
      if (subjectId) {
        where.subjectId = subjectId
      }

      const [articles, total] = await Promise.all([
        prisma.article.findMany({
          where,
          include: {
            website: true,
            subject: true,
            authors: {
              include: {
                emailValidation: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.article.count({ where }),
      ])

      return NextResponse.json({
        articles,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      })
    } catch (error) {
      console.error('Error fetching articles:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// PATCH update article status (bulk)
export async function PATCH(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const { articleIds, status } = updateStatusSchema.parse(body)

      await prisma.article.updateMany({
        where: {
          id: { in: articleIds },
        },
        data: {
          extractionStatus: status,
        },
      })

      return NextResponse.json({ success: true, updated: articleIds.length })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error updating articles:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
