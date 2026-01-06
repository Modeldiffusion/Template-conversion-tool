import axios from 'axios'
import * as cheerio from 'cheerio'
// Puppeteer temporarily disabled - requires Chrome download
// import puppeteer from 'puppeteer'
import pdfParse from 'pdf-parse'
import { extractEmailFromText, extractPhoneFromText, isWithinYears, sleep } from '../utils'
import { prisma } from '../db'

// Type placeholder for puppeteer when not installed
type Browser = any

export interface ScraperConfig {
  subjectId: string
  keywords: string[]
  websiteIds: string[]
  maxArticlesPerWebsite?: number
  yearsFilter?: number
}

export interface ScrapedArticle {
  title: string
  url: string
  publishedDate?: Date
  pdfUrl?: string
  publisher?: string
  journal?: string
  authors: {
    name: string
    email?: string
    phone?: string
  }[]
}

export class ResearchScraper {
  private browser: Browser | null = null
  private jobId: string

  constructor(jobId: string) {
    this.jobId = jobId
  }

  async initialize() {
    // Puppeteer temporarily disabled - requires Chrome download
    console.warn('Puppeteer not available - browser-based scraping disabled')
    // this.browser = await puppeteer.launch({
    //   headless: true,
    //   args: ['--no-sandbox', '--disable-setuid-sandbox'],
    // })
  }

  async cleanup() {
    if (this.browser) {
      await this.browser.close()
    }
  }

  async scrape(config: ScraperConfig): Promise<void> {
    try {
      await this.initialize()

      // Update job status
      await prisma.scraperJob.update({
        where: { id: this.jobId },
        data: { status: 'RUNNING', startedAt: new Date() },
      })

      const websites = await prisma.website.findMany({
        where: {
          id: { in: config.websiteIds },
          approved: true,
          includeInSearch: true,
        },
      })

      let totalProcessed = 0
      let totalErrors = 0

      for (const website of websites) {
        try {
          const articles = await this.scrapeWebsite(
            website,
            config.keywords,
            config.maxArticlesPerWebsite || 50,
            config.yearsFilter || 3
          )

          // Save articles to database
          for (const article of articles) {
            try {
              await this.saveArticle(article, website.id, config.subjectId, config.keywords)
              totalProcessed++
            } catch (error) {
              console.error('Error saving article:', error)
              totalErrors++
            }

            // Update progress
            await prisma.scraperJob.update({
              where: { id: this.jobId },
              data: {
                processedItems: totalProcessed,
                errorCount: totalErrors,
                progress: (totalProcessed / (websites.length * (config.maxArticlesPerWebsite || 50))) * 100,
              },
            })
          }

          // Rate limiting
          await sleep(1000)
        } catch (error) {
          console.error(`Error scraping website ${website.url}:`, error)
          totalErrors++
        }
      }

      // Mark job as completed
      await prisma.scraperJob.update({
        where: { id: this.jobId },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          totalItems: totalProcessed,
          progress: 100,
        },
      })
    } catch (error) {
      console.error('Scraper job failed:', error)
      await prisma.scraperJob.update({
        where: { id: this.jobId },
        data: {
          status: 'FAILED',
          errorLog: error instanceof Error ? error.message : 'Unknown error',
          completedAt: new Date(),
        },
      })
    } finally {
      await this.cleanup()
    }
  }

  private async scrapeWebsite(
    website: any,
    keywords: string[],
    maxArticles: number,
    yearsFilter: number
  ): Promise<ScrapedArticle[]> {
    const articles: ScrapedArticle[] = []

    // Different scraping strategies based on website category
    switch (website.category) {
      case 'ARXIV':
        return this.scrapeArxiv(keywords, maxArticles, yearsFilter)
      case 'IEEE':
        return this.scrapeIEEE(keywords, maxArticles, yearsFilter)
      case 'GOOGLE_SCHOLAR':
        return this.scrapeGoogleScholar(keywords, maxArticles, yearsFilter)
      default:
        return this.scrapeGenericWebsite(website.url, keywords, maxArticles, yearsFilter)
    }
  }

  private async scrapeArxiv(
    keywords: string[],
    maxArticles: number,
    yearsFilter: number
  ): Promise<ScrapedArticle[]> {
    const articles: ScrapedArticle[] = []

    for (const keyword of keywords.slice(0, 3)) {
      try {
        const searchUrl = `http://export.arxiv.org/api/query?search_query=all:${encodeURIComponent(keyword)}&start=0&max_results=${maxArticles}`
        const response = await axios.get(searchUrl)
        const $ = cheerio.load(response.data, { xmlMode: true })

        $('entry').each((_, entry) => {
          const $entry = $(entry)
          const publishedDate = new Date($entry.find('published').text())

          if (!isWithinYears(publishedDate, yearsFilter)) return

          const title = $entry.find('title').text().trim()
          const url = $entry.find('id').text().trim()
          const pdfUrl = url.replace('/abs/', '/pdf/') + '.pdf'

          const authors = $entry.find('author').map((_, author) => ({
            name: $(author).find('name').text().trim(),
          })).get()

          articles.push({
            title,
            url,
            publishedDate,
            pdfUrl,
            publisher: 'arXiv',
            authors,
          })
        })
      } catch (error) {
        console.error(`Error scraping arXiv for keyword ${keyword}:`, error)
      }
    }

    return articles.slice(0, maxArticles)
  }

  private async scrapeIEEE(
    keywords: string[],
    maxArticles: number,
    yearsFilter: number
  ): Promise<ScrapedArticle[]> {
    // IEEE requires API key - this is a placeholder
    // In production, integrate with IEEE Xplore API
    console.log('IEEE scraping requires API integration')
    return []
  }

  private async scrapeGoogleScholar(
    keywords: string[],
    maxArticles: number,
    yearsFilter: number
  ): Promise<ScrapedArticle[]> {
    // Google Scholar blocks automated scraping
    // Consider using Serpapi or ScraperAPI
    console.log('Google Scholar scraping requires proxy/API service')
    return []
  }

  private async scrapeGenericWebsite(
    url: string,
    keywords: string[],
    maxArticles: number,
    yearsFilter: number
  ): Promise<ScrapedArticle[]> {
    const articles: ScrapedArticle[] = []

    try {
      if (!this.browser) return articles

      const page = await this.browser.newPage()
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 })

      const content = await page.content()
      const $ = cheerio.load(content)

      // Look for common article patterns
      const articleSelectors = [
        'article',
        '.article',
        '.publication',
        '.paper',
        '[class*="research"]',
      ]

      for (const selector of articleSelectors) {
        $(selector).each((_, element) => {
          const $el = $(element)
          const title = $el.find('h1, h2, h3, .title').first().text().trim()
          const link = $el.find('a').first().attr('href')

          if (title && link) {
            articles.push({
              title,
              url: new URL(link, url).href,
              authors: [],
            })
          }
        })

        if (articles.length >= maxArticles) break
      }

      await page.close()
    } catch (error) {
      console.error(`Error scraping generic website ${url}:`, error)
    }

    return articles.slice(0, maxArticles)
  }

  private async extractDataFromPDF(pdfUrl: string): Promise<{
    emails: string[]
    phones: string[]
  }> {
    try {
      const response = await axios.get(pdfUrl, { responseType: 'arraybuffer' })
      const data = await pdfParse(Buffer.from(response.data))

      const emails = extractEmailFromText(data.text)
      const phones = extractPhoneFromText(data.text)

      return { emails, phones }
    } catch (error) {
      console.error('Error extracting data from PDF:', error)
      return { emails: [], phones: [] }
    }
  }

  private async saveArticle(
    article: ScrapedArticle,
    websiteId: string,
    subjectId: string,
    keywords: string[]
  ) {
    // Try to extract contact info from PDF if available
    let pdfData = { emails: [] as string[], phones: [] as string[] }
    if (article.pdfUrl) {
      pdfData = await this.extractDataFromPDF(article.pdfUrl)
    }

    // Create article
    const createdArticle = await prisma.article.create({
      data: {
        websiteId,
        subjectId,
        title: article.title,
        url: article.url,
        publishedDate: article.publishedDate,
        pdfUrl: article.pdfUrl,
        publisher: article.publisher,
        journal: article.journal,
        keywords,
        extractionStatus: 'EXTRACTED',
      },
    })

    // Create authors
    for (let i = 0; i < article.authors.length; i++) {
      const author = article.authors[i]
      await prisma.author.create({
        data: {
          articleId: createdArticle.id,
          name: author.name,
          email: author.email || pdfData.emails[i] || null,
          phone: author.phone || pdfData.phones[i] || null,
        },
      })
    }
  }
}
