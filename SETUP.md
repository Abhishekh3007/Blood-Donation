# 🚀 Blood Donation Platform - Setup Guide

This comprehensive setup guide will walk you through getting the Blood Donation Platform up and running on your local machine.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Project Setup](#project-setup)
3. [Supabase Configuration](#supabase-configuration)
4. [Database Setup](#database-setup)
5. [Environment Configuration](#environment-configuration)
6. [Running the Application](#running-the-application)
7. [Testing the Features](#testing-the-features)
8. [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

Before starting, ensure you have the following installed:

### Required Software
- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **Git** - [Download here](https://git-scm.com/)
- **A modern web browser** (Chrome, Firefox, Safari, or Edge)

### Verify Installation
```bash
# Check Node.js version
node --version
# Should show v18.x.x or higher

# Check npm version
npm --version
# Should show 8.x.x or higher

# Check Git version
git --version
# Should show 2.x.x or higher
```

## 📁 Project Setup

### 1. Clone the Repository
```bash
# Clone the project
git clone <repository-url>
cd blood-donation

# If you don't have the repository URL, you can create the project structure manually
```

### 2. Install Dependencies
```bash
# Install all required packages
npm install

# This will install:
# - Next.js (React framework)
# - Supabase client
# - TypeScript
# - Tailwind CSS
# - Other development dependencies
```

### 3. Verify Installation
```bash
# Check if everything is installed correctly
npm list --depth=0
```

## 🗄️ Supabase Configuration

### 1. Create a Supabase Account
1. Go to [supabase.com](https://supabase.com)
2. Click **"Start your project"**
3. Sign up with your email or GitHub account
4. Verify your email if required

### 2. Create a New Project
1. Click **"New project"**
2. Choose your organization (or create one)
3. Fill in project details:
   - **Name**: `blood-donation-platform` (or your preferred name)
   - **Database Password**: Choose a strong password (save this!)
   - **Region**: Select the region closest to your users
4. Click **"Create new project"**

### 3. Wait for Project Setup
- The project setup takes 2-3 minutes
- You'll see a progress indicator
- Once complete, you'll be redirected to the dashboard

### 4. Get Your Project Credentials
1. In the Supabase dashboard, click **"Settings"** in the left sidebar
2. Click **"API"** in the settings menu
3. Copy the following values:
   - **Project URL** (something like `https://abcdefghijklmnop.supabase.co`)
   - **anon/public key** (starts with `eyJ...`)

## 🗃️ Database Setup

### 1. Access SQL Editor
1. In your Supabase dashboard, click **"SQL Editor"** in the left sidebar
2. You'll see a query editor where you can run SQL commands

### 2. Run Initial Schema
1. Open the `supabase-schema.sql` file in your project
2. Copy all the SQL content
3. Paste it into the Supabase SQL Editor
4. Click **"Run"** (or press Ctrl+Enter)

This creates:
- ✅ `profiles` table for user information
- ✅ Row Level Security policies
- ✅ Trigger function for automatic profile creation

### 3. Run Geospatial Setup
1. Open the `supabase-geospatial.sql` file in your project
2. Copy all the SQL content
3. Paste it into the Supabase SQL Editor
4. Click **"Run"**

This enables:
- ✅ PostGIS extension for geospatial queries
- ✅ `locations` table with geography support
- ✅ `find_nearby_donors` function for donor search
- ✅ Spatial indexes for performance

### 4. Verify Database Setup
1. In Supabase dashboard, click **"Table Editor"** in the left sidebar
2. You should see:
   - `profiles` table
   - `locations` table
3. Click **"SQL Editor"** and run:
   ```sql
   SELECT * FROM profiles LIMIT 1;
   SELECT * FROM locations LIMIT 1;
   ```

## ⚙️ Environment Configuration

### 1. Create Environment File
1. In your project root directory, create a new file named `.env.local`
2. Add your Supabase credentials:

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 2. Replace with Your Values
- Replace `your-project-id` with your actual project ID
- Replace `your-anon-key-here` with your actual anon key
- Make sure there are no extra spaces or quotes

### 3. Security Note
- The `.env.local` file is automatically ignored by Git
- Never commit sensitive credentials to version control
- For production deployment, set these as environment variables in your hosting platform

## ▶️ Running the Application

### 1. Start Development Server
```bash
npm run dev
```

### 2. Open in Browser
- Open [http://localhost:3000](http://localhost:3000)
- You should see the Blood Donation Platform home page

### 3. Verify Everything Works
- The page should load without errors
- Check browser console (F12) for any issues
- Try the navigation links

## 🧪 Testing the Features

### 1. User Registration
1. Click **"Get Started"** on the home page
2. Fill out the registration form:
   - Full Name: Your name
   - Email: Your email address
   - Password: Choose a secure password
   - Blood Group: Select from dropdown
   - Phone: Your phone number
3. Click **"Sign Up"**
4. Check your email for verification link
5. Click the verification link

### 2. Login
1. Click **"Login"** on the home page
2. Enter your email and password
3. Click **"Login"**
4. You should be redirected to the dashboard

### 3. Dashboard Features
1. **Profile Section**: View your information
2. **Status Toggle**: Click "Go Active for Donation"
3. **Location Tracking**: Grant location permissions when prompted
4. **Navigation**: Try "Find Donors" and "Request Blood" buttons

### 4. Location Testing
1. In Dashboard, toggle to **"Active"** status
2. Grant location permissions in browser
3. You should see "Location tracking active"
4. Check Supabase dashboard → Table Editor → locations table
5. You should see your location data being saved

### 5. Donor Search Testing
1. Go to **"Find Donors"** page
2. Click **"Get My Location"**
3. Click **"Find Donors"**
4. If you have other active donors nearby, they'll appear in the list
5. Try different search radii (10km, 25km, 50km, 100km)

### 6. Blood Request Testing
1. Go to **"Request Blood"** page
2. Click **"Get My Location"**
3. Fill out the form:
   - Select blood group needed
   - Choose urgency level
   - Add notes if needed
4. Click **"Submit Blood Request"**

## 🔧 Troubleshooting

### Common Issues and Solutions

#### 1. "Module not found" errors
```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### 2. Supabase connection errors
- ✅ Check `.env.local` file exists and has correct values
- ✅ Verify Supabase project is active
- ✅ Check Supabase dashboard for any service outages
- ✅ Ensure you're using the correct anon key (not service role key)

#### 3. Database errors
- ✅ Verify SQL scripts ran successfully in Supabase
- ✅ Check Table Editor to confirm tables exist
- ✅ Run test queries in SQL Editor:
  ```sql
  SELECT * FROM profiles;
  SELECT * FROM locations;
  ```

#### 4. Location permission errors
- ✅ Ensure you're using HTTPS or localhost
- ✅ Grant location permissions when browser prompts
- ✅ Check browser settings for location access
- ✅ Try refreshing the page

#### 5. Build errors
```bash
# Clear Next.js cache
rm -rf .next
npm run dev
```

#### 6. TypeScript errors
- ✅ Check TypeScript configuration in `tsconfig.json`
- ✅ Ensure all imports are correct
- ✅ Run type checking: `npm run build`

### Getting Help

If you encounter issues not covered here:

1. **Check the browser console** (F12) for error messages
2. **Check Supabase logs** in the dashboard
3. **Verify environment variables** are loaded correctly
4. **Test with a fresh Supabase project** if needed

### Performance Tips

- **Database queries** are optimized with indexes
- **Location updates** are batched to reduce API calls
- **Geospatial queries** use PostGIS for efficiency
- **Images and assets** are optimized by Next.js

## 🎯 Next Steps

Once everything is working:

1. **Deploy to production** (Vercel, Netlify, etc.)
2. **Add more users** to test the donor matching
3. **Customize the UI** to match your branding
4. **Add additional features** from the roadmap
5. **Set up monitoring** and error tracking

## 📞 Support

- **Documentation**: Check the main README.md for detailed API docs
- **Issues**: Report bugs or request features
- **Community**: Join discussions and share your experience

---

**Happy coding! 🎉** Your Blood Donation Platform is now ready to save lives!
