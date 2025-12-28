import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { withAuth, AuthenticatedRequest, withRole } from '@/lib/middleware'
import { OutreachManager } from '@/lib/services/outreach'

const sendEmailSchema = z.object({
  authorIds: z.array(z.string()),
  subject: z.string(),
  body: z.string(),
  autoSend: z.boolean().optional(),
})

// POST send outreach emails
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    return withRole(req, ['ADMIN', 'SENDER'], async (authReq) => {
      try {
        const body = await request.json()
        const { authorIds, subject, body: emailBody, autoSend } = sendEmailSchema.parse(body)

        if (!authReq.user) {
          return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        // Create outreach manager with SMTP config from env
        const manager = new OutreachManager({
          provider: 'SMTP',
          smtp: {
            host: process.env.SMTP_HOST || 'smtp.ethereal.email',
            port: parseInt(process.env.SMTP_PORT || '587'),
            user: process.env.SMTP_USER || 'test@ethereal.email',
            password: process.env.SMTP_PASSWORD || 'test',
          },
        })

        if (autoSend) {
          // Send emails immediately
          const emails = authorIds.map(authorId => ({
            authorId,
            subject,
            body: emailBody,
            userId: authReq.user!.id,
          }))

          const result = await manager.sendBulkEmails(emails)

          return NextResponse.json({
            success: true,
            sent: result.sent,
            failed: result.failed,
          })
        } else {
          // Create pending outreach logs for review
          const { prisma } = await import('@/lib/db')

          for (const authorId of authorIds) {
            await prisma.outreachLog.create({
              data: {
                authorId,
                userId: authReq.user.id,
                emailSubject: subject,
                emailBody,
                status: 'PENDING',
              },
            })
          }

          return NextResponse.json({
            success: true,
            pending: authorIds.length,
            message: 'Emails queued for review',
          })
        }
      } catch (error) {
        if (error instanceof z.ZodError) {
          return NextResponse.json(
            { error: 'Invalid input', details: error.errors },
            { status: 400 }
          )
        }

        console.error('Outreach error:', error)
        return NextResponse.json(
          { error: 'Internal server error' },
          { status: 500 }
        )
      }
    })
  })
}
