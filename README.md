# Academic Research Automation Platform

A comprehensive web-based platform that automates academic research discovery, author contact extraction, email validation, and conference outreach — accelerating conference organization and academic collaboration processes.

## 🎯 Features

### Core Modules

1. **Subjects & Keywords Manager**
   - Create and manage research subjects
   - AI-powered keyword suggestions
   - Multi-select keyword organization
   - Reusable search presets

2. **Website Library**
   - Add and categorize academic sources
   - Auto-discovery via search engines
   - Approval workflow for discovered sites
   - Support for major platforms (arXiv, IEEE, Springer, Scopus, etc.)

3. **Research Runner (Scraper Engine)**
   - Automated article discovery
   - PDF extraction and parsing
   - Author and contact information extraction
   - Date filtering (articles < 3 years old)
   - Multi-threaded scraping

4. **Results Grid**
   - Advanced filtering and sorting
   - Bulk approve/reject/export actions
   - Detailed article metadata view
   - Status tracking (Pending → Approved → Outreach)

5. **Email Validation Console**
   - Multi-stage validation pipeline
   - Syntax, domain, and MX record checks
   - SMTP ping verification
   - Role email and disposable domain detection
   - Confidence scoring

6. **Outreach Manager**
   - Auto-draft personalized emails
   - Template system with merge fields
   - Review and approve workflow
   - Campaign tracking (sent, opened, clicked, bounced, replied)
   - Multiple email provider integrations

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL 14+
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Template-conversion-tool
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and configure:
   - Database connection string
   - JWT secret
   - Email service credentials (SMTP/SendGrid/etc.)
   - Optional: OpenAI API key for AI features
   - Optional: Google Search API for auto-discovery

4. **Set up the database**
   ```bash
   npm run db:push
   npm run db:generate
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to `http://localhost:3000`

## 📦 Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Prisma ORM
- **Database**: PostgreSQL
- **Scraping**: Puppeteer, Cheerio, Axios
- **Email**: Nodemailer, SendGrid, Mailgun, AWS SES
- **Validation**: DNS, SMTP verification
- **PDF Processing**: pdf-parse, Tesseract.js (OCR)

## 🗂️ Project Structure

```
Template-conversion-tool/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── auth/         # Authentication endpoints
│   │   ├── subjects/     # Subjects management
│   │   ├── keywords/     # Keywords management
│   │   ├── websites/     # Website library
│   │   ├── articles/     # Articles CRUD
│   │   ├── scraper/      # Scraper jobs
│   │   ├── email/        # Email validation
│   │   └── outreach/     # Outreach campaigns
│   ├── dashboard/        # Dashboard pages
│   │   ├── subjects/     # Subjects UI
│   │   ├── research/     # Research runner UI
│   │   ├── results/      # Results grid UI
│   │   ├── validation/   # Email validation UI
│   │   └── outreach/     # Outreach manager UI
│   ├── globals.css       # Global styles
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Landing page
├── lib/                   # Utility libraries
│   ├── services/         # Business logic
│   │   ├── scraper.ts    # Scraping engine
│   │   ├── email-validator.ts  # Email validation
│   │   └── outreach.ts   # Email sending
│   ├── db.ts             # Prisma client
│   ├── auth.ts           # Authentication utilities
│   ├── middleware.ts     # API middleware
│   └── utils.ts          # Helper functions
├── prisma/               # Database schema
│   └── schema.prisma     # Prisma schema
├── public/               # Static assets
├── .env.example          # Environment variables template
├── next.config.js        # Next.js configuration
├── tailwind.config.ts    # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies
```

## 🔐 Authentication & Authorization

### User Roles

| Role | Permissions |
|------|-------------|
| **Admin** | Full system access, configuration, all modules |
| **Analyst** | Research, approve/reject articles, view results |
| **Reviewer** | Validate emails, approve outreach campaigns |
| **Sender** | Dispatch approved outreach emails only |

### API Authentication

All API routes (except auth endpoints) require a JWT token:

```typescript
Authorization: Bearer <your-jwt-token>
```

## 📡 API Documentation

### Authentication

#### Register
```bash
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword",
  "name": "John Doe",
  "role": "ANALYST"
}
```

#### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securepassword"
}
```

### Subjects

#### Create Subject
```bash
POST /api/subjects
Authorization: Bearer <token>

{
  "name": "Machine Learning",
  "description": "AI and ML research"
}
```

#### Get All Subjects
```bash
GET /api/subjects
Authorization: Bearer <token>
```

### Scraper

#### Run Scraper Job
```bash
POST /api/scraper/run
Authorization: Bearer <token>

{
  "subjectId": "subject-id",
  "keywords": ["deep learning", "neural networks"],
  "websiteIds": ["website-id-1", "website-id-2"],
  "maxArticlesPerWebsite": 50,
  "yearsFilter": 3
}
```

#### Get Job Status
```bash
GET /api/scraper/jobs/{jobId}
Authorization: Bearer <token>
```

### Email Validation

#### Validate Email
```bash
POST /api/email/validate
Authorization: Bearer <token>

{
  "email": "author@university.edu"
}
```

#### Batch Validation
```bash
POST /api/email/validate
Authorization: Bearer <token>

{
  "authorIds": ["author-id-1", "author-id-2"]
}
```

### Outreach

#### Send Outreach Campaign
```bash
POST /api/outreach/send
Authorization: Bearer <token>

{
  "authorIds": ["author-id-1", "author-id-2"],
  "subject": "Conference Call for Papers",
  "body": "Dear {{name}}, ...",
  "autoSend": false
}
```

## 🎨 Email Templates

Templates support the following merge fields:

- `{{name}}` - Author name
- `{{subject}}` - Research subject
- `{{topic}}` - Specific topic/keyword
- `{{university}}` - Author's institution
- `{{paper_title}}` - Article title

Example:
```
Subject: Invitation to {{subject}} Conference

Dear {{name}},

We came across your recent work on "{{paper_title}}" and would like to invite you to submit to our upcoming conference on {{subject}}.

Best regards,
Conference Committee
```

## 🧪 Testing

```bash
# Run tests (when implemented)
npm test

# Run linter
npm run lint
```

## 🚢 Deployment

### Production Build

```bash
npm run build
npm start
```

### Environment Variables for Production

Ensure all required environment variables are set:

- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Strong secret key
- `SMTP_*` or other email provider credentials
- `NODE_ENV=production`

### Recommended Platforms

- **Vercel** - Easiest deployment for Next.js
- **Railway** - Good for Next.js + PostgreSQL
- **AWS** - Full control with EC2/RDS
- **DigitalOcean** - App Platform or Droplets

## 📊 Success Metrics

| Metric | Target KPI |
|--------|-----------|
| Reduce research time | 80% less manual work |
| Contact extraction accuracy | > 92% |
| Valid email ratio | > 75% after validation |
| Outreach conversion rate | > 15% positive replies |
| CFP campaign execution time | < 48 hours end-to-end |

## 🛠️ Troubleshooting

### Database Connection Issues
- Verify PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Ensure database exists: `createdb research_automation`

### Scraper Errors
- Some websites may block automated scraping
- Consider using proxy services or API integrations
- Rate limiting is built-in (1 second delay between requests)

### Email Sending Issues
- Verify SMTP credentials
- Check firewall/port settings (587 for TLS, 465 for SSL)
- For Gmail, use App Passwords, not regular password
- Consider using SendGrid or AWS SES for production

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📝 License

This project is proprietary software. All rights reserved.

## 📧 Support

For issues and questions, please open a GitHub issue or contact the development team.

## 🗺️ Roadmap

### Phase 1 (v1.0) - Core Features ✅
- Subject and keyword management
- Website library
- Research scraper
- Results grid
- Email validation
- Outreach manager

### Phase 2 (v2.0) - Analytics
- Advanced analytics dashboard
- Response tracking and metrics
- A/B testing for email templates
- Export and reporting tools

### Phase 3 (v3.0) - AI Enhancement
- OpenAI integration for keyword suggestions
- Auto-generated email templates
- Intelligent contact matching
- Duplicate detection

### Phase 4 (v4.0) - CRM Features
- Conference attendee management
- Speaker tracking
- Review committee tools
- Session scheduling

### Phase 5 (v5.0) - Enterprise
- Sponsor management
- Corporate partnership tools
- Multi-tenant support
- Advanced permissions

## 🎓 Use Cases

1. **Conference Organizers**: Find and contact potential speakers and paper authors
2. **Research Institutions**: Discover collaboration opportunities
3. **Academic Journals**: Identify potential reviewers and contributors
4. **Grant Agencies**: Find researchers in specific domains
5. **Industry R&D**: Connect with academic experts

---

**Built with ❤️ for the academic research community**
