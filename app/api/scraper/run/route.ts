import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'
import { ResearchScraper } from '@/lib/services/scraper'

const runScraperSchema = z.object({
  subjectId: z.string(),
  keywords: z.array(z.string()).min(1),
  websiteIds: z.array(z.string()).min(1),
  maxArticlesPerWebsite: z.number().optional(),
  yearsFilter: z.number().optional(),
})

// POST run scraper
export async function POST(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const body = await request.json()
      const config = runScraperSchema.parse(body)

      // Create scraper job
      const job = await prisma.scraperJob.create({
        data: {
          subjectId: config.subjectId,
          keywords: config.keywords,
          websiteIds: config.websiteIds,
          status: 'QUEUED',
          progress: 0,
        },
      })

      // Run scraper in background (in production, use a queue system like Bull)
      const scraper = new ResearchScraper(job.id)
      scraper.scrape(config).catch(error => {
        console.error('Scraper error:', error)
      })

      return NextResponse.json({
        jobId: job.id,
        status: 'queued',
        message: 'Scraper job started successfully',
      })
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          { error: 'Invalid input', details: error.errors },
          { status: 400 }
        )
      }

      console.error('Error starting scraper:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
