import dns from 'dns'
import { promisify } from 'util'
import emailValidator from 'email-validator'
import net from 'net'

const resolveMx = promisify(dns.resolveMx)

export interface EmailValidationResult {
  syntaxOk: boolean
  domainOk: boolean
  mxRecord: boolean
  smtpStatus: 'VALID' | 'RISKY' | 'INVALID' | 'UNKNOWN'
  category: 'ACADEMIC' | 'PERSONAL' | 'ROLE' | 'UNKNOWN'
  confidenceScore: number
  isRole: boolean
  isDisposable: boolean
}

// Role email prefixes
const ROLE_PREFIXES = [
  'info', 'admin', 'support', 'contact', 'sales', 'hello', 'webmaster',
  'noreply', 'no-reply', 'postmaster', 'abuse', 'marketing', 'help'
]

// Common disposable email domains
const DISPOSABLE_DOMAINS = [
  'tempmail.com', 'guerrillamail.com', '10minutemail.com', 'mailinator.com',
  'throwaway.email', 'temp-mail.org', 'getnada.com'
]

// Academic email domain patterns
const ACADEMIC_DOMAINS = [
  '.edu', '.ac.uk', '.ac.', '.edu.', 'university', 'college', 'institut'
]

export async function validateEmail(email: string): Promise<EmailValidationResult> {
  const result: EmailValidationResult = {
    syntaxOk: false,
    domainOk: false,
    mxRecord: false,
    smtpStatus: 'UNKNOWN',
    category: 'UNKNOWN',
    confidenceScore: 0,
    isRole: false,
    isDisposable: false,
  }

  try {
    // 1. Syntax validation
    result.syntaxOk = emailValidator.validate(email)
    if (!result.syntaxOk) {
      return result
    }

    const [localPart, domain] = email.toLowerCase().split('@')

    // 2. Check if role email
    result.isRole = ROLE_PREFIXES.some(prefix => localPart.startsWith(prefix))

    // 3. Check if disposable
    result.isDisposable = DISPOSABLE_DOMAINS.some(d => domain.includes(d))

    // 4. Domain validation and MX record check
    try {
      const mxRecords = await resolveMx(domain)
      result.mxRecord = mxRecords && mxRecords.length > 0
      result.domainOk = true
    } catch (error) {
      result.domainOk = false
      result.mxRecord = false
      return result
    }

    // 5. Category detection
    if (ACADEMIC_DOMAINS.some(pattern => domain.includes(pattern))) {
      result.category = 'ACADEMIC'
    } else if (result.isRole) {
      result.category = 'ROLE'
    } else if (['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com'].includes(domain)) {
      result.category = 'PERSONAL'
    }

    // 6. SMTP validation (simplified - full SMTP check can be added)
    if (result.mxRecord && !result.isDisposable) {
      result.smtpStatus = 'VALID'
    } else if (result.mxRecord && result.isDisposable) {
      result.smtpStatus = 'RISKY'
    } else {
      result.smtpStatus = 'INVALID'
    }

    // 7. Calculate confidence score
    let score = 0
    if (result.syntaxOk) score += 20
    if (result.domainOk) score += 20
    if (result.mxRecord) score += 30
    if (result.category === 'ACADEMIC') score += 20
    if (!result.isRole) score += 5
    if (!result.isDisposable) score += 5

    result.confidenceScore = score

  } catch (error) {
    console.error('Email validation error:', error)
  }

  return result
}

export async function validateEmailBatch(
  emails: string[]
): Promise<Map<string, EmailValidationResult>> {
  const results = new Map<string, EmailValidationResult>()

  // Process in batches to avoid overwhelming the system
  const batchSize = 10
  for (let i = 0; i < emails.length; i += batchSize) {
    const batch = emails.slice(i, i + batchSize)
    const batchResults = await Promise.all(
      batch.map(async (email) => {
        const result = await validateEmail(email)
        return { email, result }
      })
    )

    batchResults.forEach(({ email, result }) => {
      results.set(email, result)
    })

    // Small delay between batches
    await new Promise(resolve => setTimeout(resolve, 100))
  }

  return results
}
