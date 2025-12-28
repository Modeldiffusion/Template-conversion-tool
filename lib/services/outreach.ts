import nodemailer from 'nodemailer'
import { prisma } from '../db'

export interface EmailConfig {
  provider: 'SMTP' | 'SENDGRID' | 'MAILGUN' | 'AWS_SES'
  smtp?: {
    host: string
    port: number
    user: string
    password: string
  }
  apiKey?: string
}

export interface OutreachEmail {
  authorId: string
  subject: string
  body: string
  userId: string
}

export class OutreachManager {
  private config: EmailConfig

  constructor(config: EmailConfig) {
    this.config = config
  }

  async sendEmail(email: OutreachEmail): Promise<boolean> {
    try {
      // Get author details
      const author = await prisma.author.findUnique({
        where: { id: email.authorId },
        include: {
          article: true,
        },
      })

      if (!author || !author.email) {
        throw new Error('Author email not found')
      }

      // Create transporter based on config
      const transporter = this.createTransporter()

      // Send email
      const info = await transporter.sendMail({
        from: this.config.smtp?.user || 'noreply@research-platform.com',
        to: author.email,
        subject: email.subject,
        html: email.body,
      })

      // Log outreach
      await prisma.outreachLog.create({
        data: {
          authorId: email.authorId,
          userId: email.userId,
          emailSubject: email.subject,
          emailBody: email.body,
          status: 'SENT',
          sentAt: new Date(),
        },
      })

      return true
    } catch (error) {
      console.error('Error sending email:', error)

      // Log failed attempt
      await prisma.outreachLog.create({
        data: {
          authorId: email.authorId,
          userId: email.userId,
          emailSubject: email.subject,
          emailBody: email.body,
          status: 'FAILED',
        },
      })

      return false
    }
  }

  async sendBulkEmails(emails: OutreachEmail[]): Promise<{
    sent: number
    failed: number
  }> {
    let sent = 0
    let failed = 0

    for (const email of emails) {
      const success = await this.sendEmail(email)
      if (success) {
        sent++
      } else {
        failed++
      }

      // Rate limiting: wait 1 second between emails
      await new Promise(resolve => setTimeout(resolve, 1000))
    }

    return { sent, failed }
  }

  private createTransporter() {
    if (this.config.provider === 'SMTP' && this.config.smtp) {
      return nodemailer.createTransport({
        host: this.config.smtp.host,
        port: this.config.smtp.port,
        secure: this.config.smtp.port === 465,
        auth: {
          user: this.config.smtp.user,
          pass: this.config.smtp.password,
        },
      })
    }

    // Default transporter (for development)
    return nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      auth: {
        user: 'test@ethereal.email',
        pass: 'test',
      },
    })
  }

  generateEmailFromTemplate(
    template: string,
    variables: Record<string, string>
  ): string {
    let email = template

    Object.entries(variables).forEach(([key, value]) => {
      email = email.replace(new RegExp(`{{${key}}}`, 'g'), value)
    })

    return email
  }
}
