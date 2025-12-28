import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const createSubjectSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
})

// GET all subjects
export async function GET(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const subjects = await prisma.subject.findMany({
        include: {
          keywords: true,
          _count: {
            select: { articles: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      })

      return NextResponse.json({ subjects })
    } catch (error) {
      console.error('Error fetching subjects:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// POST create subject
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const { name, description } = createSubjectSchema.parse(body)

      const subject = await prisma.subject.create({
        data: {
          name,
          description,
        },
        include: {
          keywords: true,
        },
      })

      return NextResponse.json({ subject }, { status: 201 })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error creating subject:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
