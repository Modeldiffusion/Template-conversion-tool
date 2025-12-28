import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { withAuth, AuthenticatedRequest } from '@/lib/middleware'

// GET all scraper jobs
export async function GET(request: NextRequest) {
  return withAuth(request, async (req: AuthenticatedRequest) => {
    try {
      const { searchParams } = new URL(request.url)
      const status = searchParams.get('status')

      const where: any = {}
      if (status) {
        where.status = status
      }

      const jobs = await prisma.scraperJob.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: 50,
      })

      return NextResponse.json({ jobs })
    } catch (error) {
      console.error('Error fetching jobs:', error)
      return NextResponse.json(
        { error: 'Internal server error' },
        { status: 500 }
      )
    }
  })
}
