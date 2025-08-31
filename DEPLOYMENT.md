# 🚀 Blood Donation Platform - Deployment Guide

This guide covers deploying the Blood Donation Platform to various hosting platforms.

## 📋 Deployment Checklist

- [ ] Environment variables configured
- [ ] Database schema deployed to Supabase
- [ ] Application tested locally
- [ ] Domain configured (optional)
- [ ] SSL certificate (usually automatic)
- [ ] Monitoring and logging set up

## 🌐 Vercel Deployment (Recommended)

### Method 1: Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```
   Follow the prompts to configure your project.

4. **Set Environment Variables**
   ```bash
   vercel env add NEXT_PUBLIC_SUPABASE_URL
   vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
   ```

5. **Redeploy**
   ```bash
   vercel --prod
   ```

### Method 2: GitHub Integration

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

2. **Connect to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Configure project settings

3. **Add Environment Variables**
   - In Vercel dashboard, go to Project Settings → Environment Variables
   - Add:
     - `NEXT_PUBLIC_SUPABASE_URL`
     - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. **Deploy**
   - Vercel will automatically deploy on every push to main branch
   - Your app will be available at `your-project.vercel.app`

## ☁️ Netlify Deployment

1. **Build Configuration**
   Create `netlify.toml` in project root:
   ```toml
   [build]
     command = "npm run build"
     publish = ".next"

   [build.environment]
     NODE_VERSION = "18"

   [[redirects]]
     from = "/api/*"
     to = "/.netlify/functions/:splat"
     status = 200
   ```

2. **Deploy via Git**
   - Push to GitHub/GitLab
   - Connect repository to Netlify
   - Set build command: `npm run build`
   - Set publish directory: `.next`
   - Add environment variables in Netlify dashboard

3. **Environment Variables**
   - Go to Site Settings → Environment Variables
   - Add Supabase credentials

## 🐙 GitHub Pages (Not Recommended)

⚠️ **Note**: GitHub Pages doesn't support server-side features. Use Vercel or Netlify instead.

## 🐳 Docker Deployment

### Dockerfile
```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

### Build and Run
```bash
# Build Docker image
docker build -t blood-donation .

# Run container
docker run -p 3000:3000 -e NEXT_PUBLIC_SUPABASE_URL=... blood-donation
```

## 🔧 Environment Variables Setup

### For All Platforms

Set these environment variables in your deployment platform:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Platform-Specific Setup

#### Vercel
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
```

#### Netlify
- Site Settings → Environment Variables
- Add both variables

#### Railway
- Project Settings → Environment
- Add both variables

#### Render
- Service Settings → Environment
- Add both variables

## 🌍 Custom Domain Setup

### Vercel
1. Go to Project Settings → Domains
2. Add your custom domain
3. Follow DNS configuration instructions

### Netlify
1. Site Settings → Domain Management
2. Add custom domain
3. Configure DNS records

## 🔒 SSL Configuration

- **Vercel**: Automatic SSL certificates
- **Netlify**: Automatic SSL certificates
- **Railway**: Automatic SSL certificates
- **Render**: Automatic SSL certificates

## 📊 Monitoring & Analytics

### Error Tracking
```bash
# Install Sentry
npm install @sentry/nextjs

# Configure in next.config.js
import { withSentryConfig } from '@sentry/nextjs';

export default withSentryConfig(config, {
  dsn: process.env.SENTRY_DSN,
});
```

### Performance Monitoring
- **Vercel Analytics**: Built-in performance monitoring
- **Google Analytics**: Add GA4 tracking
- **Supabase Dashboard**: Monitor database performance

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm run build
      - run: npx vercel --prod --yes
        env:
          VERCEL_TOKEN: ${{ secrets.VERCEL_TOKEN }}
```

## 🧪 Pre-deployment Checklist

- [ ] Run `npm run build` locally
- [ ] Test all features in production build
- [ ] Verify environment variables are set
- [ ] Check Supabase connection
- [ ] Test geolocation features
- [ ] Verify responsive design
- [ ] Check for console errors
- [ ] Test on multiple browsers

## 🚨 Post-deployment Tasks

1. **Update DNS** (if using custom domain)
2. **Configure monitoring** and alerts
3. **Set up backups** for Supabase database
4. **Test all user flows** in production
5. **Configure rate limiting** if needed
6. **Set up error tracking** (Sentry, etc.)

## 🆘 Troubleshooting Deployment

### Common Issues

#### Build Failures
```bash
# Check build logs
npm run build

# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

#### Environment Variables
- Ensure all required env vars are set
- Check variable names match exactly
- Verify Supabase credentials are correct

#### Database Connection
- Test Supabase connection in production
- Check RLS policies are active
- Verify PostGIS extension is enabled

#### Performance Issues
- Enable compression
- Optimize images
- Use CDN for static assets
- Implement caching strategies

## 📞 Support

For deployment issues:
- Check platform-specific documentation
- Review build logs for errors
- Test locally with production environment variables
- Verify all dependencies are compatible

---

**Your Blood Donation Platform is now live and ready to save lives! 🎉**
