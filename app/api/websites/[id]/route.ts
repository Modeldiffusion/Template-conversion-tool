import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const updateWebsiteSchema = z.object({
  approved: z.boolean().optional(),
  includeInSearch: z.boolean().optional(),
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
  ]).optional(),
})

// PATCH update website
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const data = updateWebsiteSchema.parse(body)

      const website = await prisma.website.update({
        where: { id: params.id },
        data,
      })

      return NextResponse.json({ website })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error updating website:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// DELETE website
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      await prisma.website.delete({
        where: { id: params.id },
      })

      return NextResponse.json({ success: true })
    } catch (error) {
      console.error('Error deleting website:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
