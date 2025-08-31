# 🩸 Blood Donation Platform

A modern, full-stack web application that connects blood donors with recipients in need, built with Next.js and Supabase. This platform enables real-time location-based donor matching, secure authentication, and efficient blood donation coordination.

## ✨ Features

### 🔐 Authentication & User Management
- Secure user registration and login with Supabase Auth
- JWT-based authentication
- Automatic profile creation on signup
- Role-based access (Donors & Recipients)

### 📍 Real-time Location Tracking
- GPS-based donor location tracking
- PostGIS-powered geospatial queries
- Configurable search radius (10km - 100km)
- Real-time location updates for active donors

### 🗺️ Donor Discovery
- Find nearby active donors within specified radius
- Distance calculation with high accuracy
- Blood group filtering
- Direct contact information for matched donors

### 📊 Dashboard & Status Management
- Donor status toggle (Active/Inactive)
- Profile management
- Location tracking status
- Request blood functionality

### 🔒 Security & Privacy
- Row Level Security (RLS) in Supabase
- Secure API endpoints
- Data encryption at rest
- GDPR-compliant location data handling

## 🛠️ Tech Stack

### Frontend
- **Next.js 15** - React framework with App Router
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first CSS framework
- **React Hooks** - State management

### Backend & Database
- **Supabase** - Backend-as-a-Service
- **PostgreSQL** - Primary database
- **PostGIS** - Geospatial extensions
- **Supabase Auth** - Authentication service

### APIs & Integrations
- **Supabase Client** - Database and auth operations
- **Geolocation API** - Browser location services
- **RESTful APIs** - Custom API routes

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn** or **pnpm**
- **Git**
- A **Supabase account** (free tier available)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd blood-donation
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set up Supabase

#### Create a Supabase Project
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project"
3. Choose your organization and create a new project
4. Wait for the project to be set up (usually 2-3 minutes)

#### Get Your Project Credentials
1. In your Supabase dashboard, go to **Settings > API**
2. Copy your **Project URL** and **anon/public key**

#### Configure Environment Variables
1. Create a `.env.local` file in the root directory:
```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
```

### 4. Set up the Database

#### Run Initial Schema
1. In your Supabase dashboard, go to **SQL Editor**
2. Copy the contents of `supabase-schema.sql`
3. Paste and run it to create the basic tables and policies

#### Run Geospatial Setup
1. Copy the contents of `supabase-geospatial.sql`
2. Paste and run it in the SQL Editor
3. This enables PostGIS and creates the geospatial functions

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
blood-donation/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── location/
│   │   │       └── route.ts          # Location update API
│   │   ├── dashboard/
│   │   │   └── page.tsx              # Donor dashboard
│   │   ├── find-donors/
│   │   │   └── page.tsx              # Donor search page
│   │   ├── login/
│   │   │   └── page.tsx              # Login page
│   │   ├── request/
│   │   │   └── page.tsx              # Blood request page
│   │   ├── signup/
│   │   │   └── page.tsx              # Registration page
│   │   ├── layout.tsx                # Root layout
│   │   ├── page.tsx                  # Home page
│   │   └── globals.css               # Global styles
│   ├── lib/
│   │   ├── auth-context.tsx          # Authentication context
│   │   └── supabaseClient.js         # Supabase client setup
├── prisma/                           # (Optional) Prisma schema
├── supabase-geospatial.sql           # PostGIS setup
├── supabase-schema.sql               # Initial database schema
├── supabase-schema-update.sql        # Schema updates
├── .env.local                        # Environment variables
├── package.json                      # Dependencies
├── tailwind.config.js               # Tailwind configuration
└── tsconfig.json                     # TypeScript configuration
```

## 🔧 Configuration

### Environment Variables

Create a `.env.local` file with:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Database Tables

The application uses the following main tables:

- **`profiles`** - User profiles with blood group and status
- **`locations`** - Geospatial location data for donors
- **`auth.users`** - Supabase authentication users

## 📖 API Documentation

### Authentication Endpoints

All API endpoints require authentication except registration and login.

### Location API

**POST** `/api/location`

Updates a donor's location when they are active.

**Request Body:**
```json
{
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

**Response:**
```json
{
  "success": true
}
```

### Database Functions

#### `find_nearby_donors`

Finds active donors within a specified radius.

**Parameters:**
- `user_lat` (float) - User's latitude
- `user_long` (float) - User's longitude
- `search_radius_meters` (float) - Search radius in meters (default: 50000)

**Returns:**
```sql
user_id, full_name, blood_group, phone_number, distance_meters
```

## 🧪 Testing the Application

### 1. User Registration
1. Visit the home page
2. Click "Get Started"
3. Fill out the registration form
4. Check your email for verification

### 2. Donor Setup
1. Login to your account
2. Go to Dashboard
3. Toggle to "Active" status
4. Grant location permissions
5. Your location will be tracked automatically

### 3. Finding Donors
1. Go to "Find Donors" page
2. Click "Get My Location"
3. Click "Find Donors"
4. View nearby active donors
5. Call donors directly using the call button

### 4. Requesting Blood
1. Go to "Request Blood" page
2. Get your location
3. Fill out the request form
4. Submit the request

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy!

### Environment Variables for Production

Make sure to set these in your deployment platform:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-production-anon-key
```

## 🔒 Security Considerations

- **Row Level Security (RLS)** is enabled on all tables
- **JWT tokens** are used for API authentication
- **Location data** is only collected when donors are active
- **Phone numbers** are only visible to matched recipients
- **All communication** goes through Supabase's secure APIs

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit your changes: `git commit -am 'Add new feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

### Development Guidelines

- Use TypeScript for type safety
- Follow the existing code style
- Test location features on real devices
- Ensure responsive design works on mobile
- Add proper error handling

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

If you encounter any issues:

1. Check the browser console for errors
2. Verify your Supabase credentials
3. Ensure location permissions are granted
4. Check the Supabase dashboard for database errors

## 🗺️ Roadmap

- [ ] Mobile app development (React Native)
- [ ] Push notifications for urgent requests
- [ ] Payment integration for thank-you gestures
- [ ] Admin dashboard for managing users
- [ ] Emergency broadcast system
- [ ] Integration with hospitals and blood banks
- [ ] Multi-language support

---

**Built with ❤️ to save lives through efficient blood donation coordination.**
