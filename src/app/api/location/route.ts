import { supabase } from '@/lib/supabaseClient';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { latitude, longitude } = await request.json();

    if (!latitude || !longitude) {
      return NextResponse.json({ error: 'Latitude and longitude are required' }, { status: 400 });
    }

    // Save location to Supabase using geography type
    const { error } = await supabase
      .from('locations')
      .upsert({
        user_id: user.id,
        location: `POINT(${longitude} ${latitude})`, // PostGIS geography format
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error saving location:', error);
      return NextResponse.json({ error: 'Failed to save location' }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Location API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
