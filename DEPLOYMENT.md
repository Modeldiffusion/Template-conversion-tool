# Deployment Guide

## Prerequisites for Deployment

- PostgreSQL database (cloud or self-hosted)
- Node.js 18+ runtime environment
- Email service provider account (SMTP, SendGrid, etc.)
- Domain name (optional but recommended)

## Option 1: Deploy to Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Steps:

1. **Push your code to GitHub**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "Import Project"
   - Connect your GitHub repository
   - Select the repository

3. **Configure Environment Variables**
   Add the following in Vercel dashboard:
   ```
   DATABASE_URL=postgresql://user:password@host:5432/dbname
   JWT_SECRET=your-super-secret-key
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASSWORD=your-app-password
   NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
   NODE_ENV=production
   ```

4. **Deploy Database**
   - Use [Neon](https://neon.tech), [Supabase](https://supabase.com), or [Railway](https://railway.app) for PostgreSQL
   - Run migrations: `npx prisma db push`

5. **Deploy**
   - Vercel will automatically build and deploy
   - Your app will be live at `your-project.vercel.app`

## Option 2: Deploy to Railway

Railway provides easy deployment with database included.

### Steps:

1. **Create Railway Account**
   - Go to [railway.app](https://railway.app)
   - Sign up with GitHub

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository

3. **Add PostgreSQL**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will create a database and provide `DATABASE_URL`

4. **Set Environment Variables**
   - Go to project settings
   - Add all variables from `.env.example`

5. **Deploy**
   - Railway auto-deploys on git push
   - Get your app URL from the dashboard

## Option 3: Deploy to AWS

For production workloads with full control.

### Architecture:

- **EC2** for Next.js application
- **RDS** for PostgreSQL database
- **SES** for email sending
- **S3** for PDF storage (optional)
- **CloudFront** for CDN (optional)

### Steps:

1. **Launch RDS PostgreSQL Instance**
   ```bash
   # Create RDS instance via AWS Console
   # Note the endpoint and credentials
   ```

2. **Launch EC2 Instance**
   ```bash
   # Use Ubuntu 22.04 LTS
   # t3.medium or larger recommended
   ```

3. **Install Dependencies on EC2**
   ```bash
   # SSH into EC2
   sudo apt update
   sudo apt install -y nodejs npm postgresql-client nginx

   # Install pm2 for process management
   sudo npm install -g pm2
   ```

4. **Clone and Setup Application**
   ```bash
   git clone <your-repo>
   cd Template-conversion-tool
   npm install
   npm run build

   # Set up environment variables
   nano .env
   ```

5. **Run with PM2**
   ```bash
   pm2 start npm --name "research-platform" -- start
   pm2 save
   pm2 startup
   ```

6. **Configure Nginx Reverse Proxy**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

7. **Set up SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

## Option 4: Docker Deployment

### Dockerfile

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npx prisma generate
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=postgresql://postgres:password@db:5432/research
      - JWT_SECRET=${JWT_SECRET}
      - SMTP_HOST=${SMTP_HOST}
      - SMTP_USER=${SMTP_USER}
      - SMTP_PASSWORD=${SMTP_PASSWORD}
    depends_on:
      - db

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_PASSWORD=password
      - POSTGRES_DB=research
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

### Deploy with Docker

```bash
# Build and run
docker-compose up -d

# Run migrations
docker-compose exec app npx prisma db push

# View logs
docker-compose logs -f app
```

## Database Setup

### Initialize Database

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# (Optional) Seed initial data
npx prisma db seed
```

### Create First Admin User

```bash
# Using Prisma Studio
npx prisma studio

# Or via API after deployment
curl -X POST https://your-domain.com/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@yourdomain.com",
    "password": "SecurePassword123",
    "name": "Admin User",
    "role": "ADMIN"
  }'
```

## Email Configuration

### Gmail SMTP

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password  # Not your regular password!
```

**To get App Password:**
1. Go to Google Account Settings
2. Security → 2-Step Verification
3. App passwords → Generate

### SendGrid

```env
SENDGRID_API_KEY=your-sendgrid-api-key
```

### AWS SES

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your-access-key
AWS_SECRET_ACCESS_KEY=your-secret-key
```

## Monitoring & Maintenance

### Health Checks

Create `/api/health/route.ts`:

```typescript
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json({ status: 'healthy', db: 'connected' })
  } catch (error) {
    return NextResponse.json(
      { status: 'unhealthy', db: 'disconnected' },
      { status: 503 }
    )
  }
}
```

### Logging

Use PM2 for logs in production:

```bash
pm2 logs research-platform
pm2 logs --lines 100
pm2 flush  # Clear logs
```

### Database Backups

```bash
# Automated daily backup
0 2 * * * pg_dump $DATABASE_URL > /backups/db-$(date +\%Y\%m\%d).sql
```

## Performance Optimization

### Enable Caching

Add to `next.config.js`:

```javascript
module.exports = {
  ...
  images: {
    domains: ['localhost', 'your-domain.com'],
  },
  compress: true,
  poweredByHeader: false,
}
```

### Database Indexing

Ensure indexes are created (already in schema):
```prisma
@@index([email])
@@index([extractionStatus])
@@index([publishedDate])
```

### CDN Setup

- Use Vercel's CDN (automatic)
- Or CloudFront for AWS deployments
- Cache static assets for 1 year

## Security Checklist

- [ ] Change default JWT_SECRET
- [ ] Use strong database passwords
- [ ] Enable SSL/HTTPS
- [ ] Set up firewall rules
- [ ] Implement rate limiting
- [ ] Regular security updates
- [ ] Database encryption at rest
- [ ] Backup sensitive data
- [ ] Use environment variables (never commit secrets)
- [ ] Enable CORS only for your domain

## Troubleshooting

### Build Fails

```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Database Connection Error

```bash
# Test connection
psql $DATABASE_URL

# Check if database exists
psql -l
```

### Email Not Sending

```bash
# Test SMTP connection
npm install -g smtp-connection-tester
smtp-connection-tester smtp.gmail.com:587
```

## Cost Estimates

### Vercel + Neon (Starter)
- Vercel Hobby: Free
- Neon PostgreSQL: Free (0.5GB)
- **Total: $0/month** (for development)

### Railway (Small Production)
- Railway Pro: $5/month
- PostgreSQL: $5/month
- **Total: $10/month**

### AWS (Medium Production)
- EC2 t3.medium: $30/month
- RDS db.t3.small: $25/month
- Data transfer: $10/month
- **Total: ~$65/month**

### Enterprise Setup
- EC2 t3.large: $60/month
- RDS db.m5.large: $120/month
- Load balancer: $20/month
- **Total: ~$200/month**

## Post-Deployment

1. **Test all features**
   - User registration/login
   - Subject creation
   - Scraper runs
   - Email validation
   - Outreach campaigns

2. **Set up monitoring**
   - Uptime monitoring (UptimeRobot, Pingdom)
   - Error tracking (Sentry)
   - Analytics (Vercel Analytics, Google Analytics)

3. **Configure DNS**
   - Point your domain to deployment
   - Set up SSL certificates
   - Configure email SPF/DKIM records

4. **User Training**
   - Create admin accounts
   - Provide documentation
   - Conduct training sessions

---

**Deployment complete! 🚀**
