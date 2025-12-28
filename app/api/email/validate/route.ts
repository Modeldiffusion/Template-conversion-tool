import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { validateEmail, validateEmailBatch } from '@/lib/services/email-validator'

const validateSchema = z.object({
  email: z.string().email().optional(),
  authorIds: z.array(z.string()).optional(),
})

// POST validate emails
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const { email, authorIds } = validateSchema.parse(body)

      // Single email validation
      if (email) {
        const result = await validateEmail(email)
        return NextResponse.json({ validation: result })
      }

      // Batch validation for authors
      if (authorIds && authorIds.length > 0) {
        const authors = await prisma.author.findMany({
          where: { id: { in: authorIds } },
        })

        const emails = authors
          .filter(a => a.email)
          .map(a => a.email as string)

        const results = await validateEmailBatch(emails)

        // Save validation results
        for (const author of authors) {
          if (!author.email) continue

          const validation = results.get(author.email)
          if (!validation) continue

          await prisma.emailValidation.upsert({
            where: { authorId: author.id },
            create: {
              authorId: author.id,
              ...validation,
            },
            update: validation,
          })
        }

        return NextResponse.json({
          success: true,
          validated: results.size,
          results: Array.from(results.entries()).map(([email, result]) => ({
            email,
            ...result,
          })),
        })
      }

      return NextResponse.json(
        { error: 'Either email or authorIds must be provided' },
        { status: 400 }
      )
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Email validation error:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
