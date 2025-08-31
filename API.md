# 📡 Blood Donation Platform - API Documentation

This document provides detailed information about the API endpoints and database functions used in the Blood Donation Platform.

## 🔗 Base URL

```
Development: http://localhost:3000
Production: https://your-domain.com
```

## 🔐 Authentication

All API endpoints require authentication except user registration and login. Authentication is handled via Supabase JWT tokens.

### Headers Required
```
Authorization: Bearer <supabase-jwt-token>
```

## 📍 API Endpoints

### POST /api/location

Updates a donor's current location when they are active.

**Authentication:** Required
**Content-Type:** application/json

#### Request Body
```json
{
  "latitude": 12.9716,
  "longitude": 77.5946
}
```

#### Success Response (200)
```json
{
  "success": true
}
```

#### Error Responses
```json
// 401 Unauthorized
{
  "error": "Unauthorized"
}

// 400 Bad Request
{
  "error": "Latitude and longitude are required"
}

// 500 Internal Server Error
{
  "error": "Failed to save location"
}
```

#### Usage Example
```javascript
const response = await fetch('/api/location', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    latitude: 12.9716,
    longitude: 77.5946
  })
});

const result = await response.json();
```

## 🗄️ Database Functions

### find_nearby_donors

Finds active donors within a specified radius of a location.

#### Parameters
- `user_lat` (float): User's latitude coordinate
- `user_long` (float): User's longitude coordinate
- `search_radius_meters` (float, optional): Search radius in meters (default: 50000)

#### Returns
A table with the following columns:
- `user_id` (uuid): Unique identifier of the donor
- `full_name` (text): Donor full name
- `blood_group` (text): Donor blood group (A+, A-, B+, B-, AB+, AB-, O+, O-)
- `phone_number` (text): Donor phone number for contact
- `distance_meters` (float): Distance from user location in meters

#### SQL Usage
```sql
-- Find donors within 50km of Bangalore
SELECT * FROM find_nearby_donors(12.9716, 77.5946, 50000);

-- Find donors within 10km
SELECT * FROM find_nearby_donors(12.9716, 77.5946, 10000);
```

#### JavaScript Usage
```javascript
import { supabase } from '@/lib/supabaseClient';

const findDonors = async (latitude, longitude, radius = 50000) => {
  const { data, error } = await supabase.rpc('find_nearby_donors', {
    user_lat: latitude,
    user_long: longitude,
    search_radius_meters: radius
  });

  if (error) {
    console.error('Error finding donors:', error);
    return [];
  }

  return data;
};

// Usage
const donors = await findDonors(12.9716, 77.5946, 25000);
console.log(donors);
```

## 📊 Database Tables

### profiles

Stores user profile information and donation status.

#### Schema
```sql
CREATE TABLE profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  full_name text,
  blood_group text,
  phone_number text,
  status text DEFAULT 'INACTIVE'
);
```

#### Columns
- `id` (uuid): References auth.users.id, primary key
- `full_name` (text): User's full name
- `blood_group` (text): Blood group (A+, A-, B+, B-, AB+, AB-, O+, O-)
- `phone_number` (text): Contact phone number
- `status` (text): Donor status ('ACTIVE' or 'INACTIVE')

### locations

Stores geospatial location data for active donors.

#### Schema
```sql
CREATE TABLE locations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid REFERENCES auth.users NOT NULL,
  location geography(Point, 4326) NOT NULL,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);
```

#### Columns
- `id` (uuid): Auto-generated primary key
- `user_id` (uuid): References auth.users.id
- `location` (geography): PostGIS geography point (longitude, latitude)
- `created_at` (timestamp): Record creation timestamp
- `updated_at` (timestamp): Last update timestamp

## 🔒 Security & Permissions

### Row Level Security (RLS)

All tables have Row Level Security enabled:

#### profiles table policies:
- Users can view all profiles (for donor search)
- Users can insert their own profile
- Users can update their own profile

#### locations table policies:
- Users can view their own locations
- Users can insert their own locations
- Users can update their own locations

### Authentication Flow

1. **Registration**: User signs up via Supabase Auth
2. **Profile Creation**: Trigger automatically creates profile entry
3. **Login**: User receives JWT token
4. **API Access**: JWT token included in Authorization header
5. **Data Access**: RLS policies control what data user can access

## ⚡ Rate Limiting

- Location updates: Limited by browser geolocation API
- Donor searches: No explicit rate limiting (handled by Supabase)
- General API: Protected by Supabase authentication

## 📊 Performance Considerations

### Indexes
- `locations.user_id` - For fast user location lookups
- `locations.updated_at` - For time-based queries
- `locations.location` - GIST index for geospatial queries

### Query Optimization
- Geospatial queries use PostGIS functions for efficiency
- Distance calculations are performed server-side
- Results are ordered by distance for relevance

## 🧪 Testing

### Test Location API
```bash
curl -X POST http://localhost:3000/api/location \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"latitude": 12.9716, "longitude": 77.5946}'
```

### Test Database Function
```javascript
// In Supabase SQL Editor
SELECT * FROM find_nearby_donors(12.9716, 77.5946, 50000);
```

## 🚨 Error Handling

### Common Error Codes
- `400` - Bad Request (missing required fields)
- `401` - Unauthorized (invalid or missing JWT)
- `500` - Internal Server Error (database or server issues)

### Error Response Format
```json
{
  "error": "Error message description"
}
```

## 🔄 WebSocket/Realtime (Future)

Currently, the platform uses polling for location updates. Future enhancements may include:

- WebSocket connections for real-time location updates
- Server-sent events for instant notifications
- Real-time donor status updates

## 📝 Changelog

### v1.0.0
- Initial API implementation
- Basic location tracking
- Donor search functionality
- Authentication integration

---

For more information about the frontend implementation, see the main README.md file.
