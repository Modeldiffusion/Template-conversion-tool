import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const updateArticleSchema = z.object({
  title: z.string().optional(),
  extractionStatus: z.enum(['PENDING', 'EXTRACTED', 'APPROVED', 'REJECTED', 'OUTREACH']).optional(),
})

// GET single article
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const article = await prisma.article.findUnique({
        where: { id: params.id },
        include: {
          website: true,
          subject: true,
          authors: {
            include: {
              emailValidation: true,
            },
          },
        },
      })

      if (!article) {
        return NextResponse.json(
          { error: 'Article not found' },
          { status: 404 }
        )
      }

      return NextResponse.json({ article })
    } catch (error) {
      console.error('Error fetching article:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// PATCH update article
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const data = updateArticleSchema.parse(body)

      const article = await prisma.article.update({
        where: { id: params.id },
        data,
        include: {
          authors: {
            include: {
              emailValidation: true,
            },
          },
        },
      })

      return NextResponse.json({ article })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error updating article:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// DELETE article
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      await prisma.article.delete({
        where: { id: params.id },
      })

      return NextResponse.json({ success: true })
    } catch (error) {
      console.error('Error deleting article:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
