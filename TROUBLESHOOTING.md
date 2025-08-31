# 🔧 Blood Donation Platform - Troubleshooting Guide

This guide helps you diagnose and fix common issues with the Blood Donation Platform.

## 📋 Quick Diagnosis

### 1. Check Browser Console
Press `F12` or `Ctrl+Shift+I` to open developer tools, then check the **Console** tab for errors.

### 2. Verify Environment Setup
```bash
# Check if .env.local exists
ls -la .env.local

# Check environment variables
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### 3. Test Supabase Connection
```javascript
// In browser console
import { supabase } from './lib/supabaseClient.js';
console.log('Supabase client:', supabase);
```

## 🚨 Common Issues & Solutions

### Issue 1: "Module not found" Errors

**Symptoms:**
```
Cannot find module '@/lib/supabaseClient'
```

**Solutions:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Check if file exists
ls -la src/lib/supabaseClient.js

# Verify import path in tsconfig.json
cat tsconfig.json | grep "paths"
```

### Issue 2: Supabase Connection Errors

**Symptoms:**
```
Failed to fetch
TypeError: NetworkError when attempting to fetch
```

**Solutions:**
1. **Check Environment Variables**
   ```bash
   # Verify .env.local content
   cat .env.local
   ```

2. **Test Supabase URL**
   ```bash
   # Ping Supabase endpoint
   curl -I $NEXT_PUBLIC_SUPABASE_URL
   ```

3. **Check Supabase Project Status**
   - Go to Supabase dashboard
   - Verify project is not paused
   - Check for any service outages

4. **Verify API Key**
   - Ensure you're using the `anon` key, not `service_role` key
   - Regenerate key if compromised

### Issue 3: Authentication Issues

**Symptoms:**
```
Auth session missing or invalid
User not authenticated
```

**Solutions:**
1. **Check Supabase Auth Configuration**
   - Go to Supabase Dashboard → Authentication → Settings
   - Verify site URL is correct
   - Check redirect URLs

2. **Clear Browser Storage**
   ```javascript
   // In browser console
   localStorage.clear();
   sessionStorage.clear();
   ```

3. **Test Auth Flow**
   ```javascript
   // In browser console
   const { data, error } = await supabase.auth.getSession();
   console.log('Session:', data);
   ```

### Issue 4: Database Errors

**Symptoms:**
```
relation "profiles" does not exist
permission denied for table profiles
```

**Solutions:**
1. **Verify Database Schema**
   ```sql
   -- In Supabase SQL Editor
   SELECT table_name FROM information_schema.tables
   WHERE table_schema = 'public';
   ```

2. **Check RLS Policies**
   ```sql
   -- In Supabase SQL Editor
   SELECT * FROM pg_policies WHERE tablename = 'profiles';
   ```

3. **Re-run Schema Scripts**
   - Execute `supabase-schema.sql`
   - Execute `supabase-geospatial.sql`

4. **Test Database Connection**
   ```javascript
   // In browser console
   const { data, error } = await supabase.from('profiles').select('*').limit(1);
   console.log('DB Test:', { data, error });
   ```

### Issue 5: Location Permission Errors

**Symptoms:**
```
Geolocation permission denied
User denied geolocation prompt
```

**Solutions:**
1. **Check Browser Permissions**
   - Click the lock icon in address bar
   - Ensure location permission is granted

2. **Use HTTPS**
   - Geolocation requires secure context
   - Deploy to HTTPS-enabled platform

3. **Reset Permissions**
   ```javascript
   // In browser console
   navigator.permissions.query({name:'geolocation'}).then(result => {
     console.log('Geolocation permission:', result.state);
   });
   ```

### Issue 6: Build Errors

**Symptoms:**
```
Build failed
TypeScript errors
Module resolution errors
```

**Solutions:**
1. **Clear Build Cache**
   ```bash
   rm -rf .next
   npm run build
   ```

2. **Check TypeScript Configuration**
   ```bash
   npx tsc --noEmit
   ```

3. **Verify Dependencies**
   ```bash
   npm ls --depth=0
   ```

4. **Update Dependencies**
   ```bash
   npm update
   ```

### Issue 7: Performance Issues

**Symptoms:**
```
Slow page loads
Database query timeouts
High memory usage
```

**Solutions:**
1. **Optimize Database Queries**
   ```sql
   -- Check query performance
   EXPLAIN ANALYZE SELECT * FROM find_nearby_donors(12.9716, 77.5946, 50000);
   ```

2. **Enable Caching**
   ```javascript
   // Add to next.config.js
   module.exports = {
     experimental: {
       optimizeCss: true,
     },
   };
   ```

3. **Monitor Resource Usage**
   - Check browser DevTools → Performance
   - Monitor Supabase dashboard metrics

## 🛠️ Advanced Debugging

### 1. Enable Debug Logging

```javascript
// In your components
const DEBUG = process.env.NODE_ENV === 'development';

if (DEBUG) {
  console.log('Debug info:', { user, location, error });
}
```

### 2. Supabase Debug Mode

```javascript
// Enable Supabase debug logging
const supabase = createClient(url, key, {
  auth: {
    debug: true
  }
});
```

### 3. Network Inspection

1. Open DevTools → Network tab
2. Filter by "supabase"
3. Check request/response details
4. Look for failed requests

### 4. Database Query Logging

```sql
-- Enable query logging in Supabase
SET log_statement = 'all';
```

## 📊 Monitoring & Logs

### Supabase Dashboard
- **Database**: Check query performance
- **Auth**: Monitor authentication events
- **Logs**: View API request logs
- **Reports**: Check for errors and performance

### Application Logs
```bash
# View Next.js logs
npm run dev

# Build logs
npm run build
```

### Browser Logs
- **Console**: JavaScript errors and logs
- **Network**: Failed API requests
- **Application**: Storage and cache issues

## 🚑 Emergency Fixes

### Complete Reset
```bash
# Stop development server
# Clear all caches
rm -rf .next node_modules/.cache

# Reinstall dependencies
npm install

# Clear browser data
# Restart development server
npm run dev
```

### Database Reset
```sql
-- In Supabase SQL Editor (CAUTION: Deletes all data)
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS profiles;

-- Then re-run schema scripts
```

### Environment Reset
```bash
# Remove and recreate .env.local
rm .env.local
touch .env.local

# Add fresh credentials
echo "NEXT_PUBLIC_SUPABASE_URL=your_url" >> .env.local
echo "NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key" >> .env.local
```

## 📞 Getting Help

### Before Asking for Help
1. **Gather Information**
   - Browser and version
   - Node.js version
   - Error messages (full text)
   - Steps to reproduce

2. **Check Documentation**
   - README.md
   - SETUP.md
   - API.md

3. **Try Solutions**
   - Restart development server
   - Clear browser cache
   - Test in incognito mode

### Support Channels
- **GitHub Issues**: For bugs and feature requests
- **Supabase Community**: For database-specific issues
- **Next.js Discord**: For framework-related questions

### Debug Information Template
```markdown
**Issue Description:**
[Brief description of the problem]

**Environment:**
- Browser: [Chrome/Firefox/Safari]
- OS: [Windows/Mac/Linux]
- Node.js: [version]
- Next.js: [version]

**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]

**Expected Behavior:**
[What should happen]

**Actual Behavior:**
[What actually happens]

**Error Messages:**
```
[Full error text]
```

**Additional Context:**
[Any other relevant information]
```

---

**Remember**: Most issues are caused by environment configuration or missing dependencies. Start with the basics and work your way up! 🔧
