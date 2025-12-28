import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

const createKeywordSchema = z.object({
  subjectId: z.string(),
  keywordText: z.string().min(2),
  aiGenerated: z.boolean().optional(),
})

// POST create keyword
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const { subjectId, keywordText, aiGenerated } = createKeywordSchema.parse(body)

      const keyword = await prisma.keyword.create({
        data: {
          subjectId,
          keywordText,
          aiGenerated: aiGenerated || false,
        },
      })

      return NextResponse.json({ keyword }, { status: 201 })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error creating keyword:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}

// DELETE keyword
export async function DELETE(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const id = searchParams.get('id')

      if (!id) {
        return NextResponse.json(
          { error: 'Keyword ID is required' },
          { status: 400 }
        )
      }

      await prisma.keyword.delete({
        where: { id },
      })

      return NextResponse.json({ success: true })
    } catch (error) {
      console.error('Error deleting keyword:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
