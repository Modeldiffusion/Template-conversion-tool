import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const updateSubjectSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
})

// GET single subject
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const subject = await prisma.subject.findUnique({
        where: { id: params.id },
        include: {
          keywords: true,
          articles: {
            take: 10,
            orderBy: { createdAt: 'desc' },
          },
        },
      })

      if (!subject) {
        return NextResponse.json(
          { error: 'Subject not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({ subject })
    } catch (error) {
      console.error('Error fetching subject:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// PATCH update subject
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const data = updateSubjectSchema.parse(body)

      const subject = await prisma.subject.update({
        where: { id: params.id },
        data,
        include: {
          keywords: true,
        },
      })

      return NextResponse.json({ subject })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error updating subject:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// DELETE subject
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      await prisma.subject.delete({
        where: { id: params.id },
      })

      return NextResponse.json({ success: true })
    } catch (error) {
      console.error('Error deleting subject:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
