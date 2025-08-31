'use client';

import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState, useCallback } from 'react';

interface Profile {
  id: string;
  full_name: string;
  blood_group: string;
  phone_number: string;
  status: string;
}

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string>('');

  const fetchProfile = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (error) {
      console.error('Error fetching profile:', error);
    } else {
      setProfile(data);
    }
    setProfileLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const toggleStatus = async () => {
    if (!profile) return;

    const newStatus = profile.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';

    const { error } = await supabase
      .from('profiles')
      .update({ status: newStatus })
      .eq('id', user!.id);

    if (error) {
      console.error('Error updating status:', error);
    } else {
      setProfile({ ...profile, status: newStatus });
    }
  };

  const sendLocationToServer = async (latitude: number, longitude: number) => {
    try {
      const response = await fetch('/api/location', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ latitude, longitude }),
      });

      if (!response.ok) {
        console.error('Failed to send location');
      }
    } catch (error) {
      console.error('Error sending location:', error);
    }
  };

  useEffect(() => {
    let watchId: number | null = null;

    if (profile?.status === 'ACTIVE') {
      if (!navigator.geolocation) {
        setLocationError('Geolocation is not supported by this browser.');
        return;
      }

      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setLocation({ latitude, longitude });
          setLocationError('');
          sendLocationToServer(latitude, longitude);
        },
        (error) => {
          console.error('Geolocation error:', error);
          setLocationError(`Geolocation error: ${error.message}`);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000,
        }
      );
    }

    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [profile?.status]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (loading || profileLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Donor Dashboard</h1>
          <div className="flex gap-4">
            <a
              href="/find-donors"
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
            >
              Find Donors
            </a>
            <a
              href="/request"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              Request Blood
            </a>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Logout
            </button>
          </div>
        </div>

        {profile && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg shadow-md">
              <h2 className="text-2xl font-semibold mb-4">Profile</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Name</label>
                  <p className="mt-1 text-lg">{profile.full_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Blood Group</label>
                  <p className="mt-1 text-lg">{profile.blood_group}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Phone</label>
                  <p className="mt-1 text-lg">{profile.phone_number}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <p className={`mt-1 text-lg ${profile.status === 'ACTIVE' ? 'text-green-600' : 'text-gray-600'}`}>
                    {profile.status}
                  </p>
                </div>
              </div>
              <button
                onClick={toggleStatus}
                className={`mt-6 px-6 py-3 rounded-lg transition font-semibold ${
                  profile.status === 'ACTIVE'
                    ? 'bg-gray-600 text-white hover:bg-gray-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {profile.status === 'ACTIVE' ? 'Go Inactive' : 'Go Active for Donation'}
              </button>
            </div>

            {profile.status === 'ACTIVE' && (
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h2 className="text-2xl font-semibold mb-4">Location Tracking</h2>
                {location ? (
                  <div>
                    <p className="text-green-600 mb-2">✓ Location tracking active</p>
                    <p className="text-sm text-gray-600">
                      Current location: {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                    </p>
                  </div>
                ) : locationError ? (
                  <p className="text-red-600">{locationError}</p>
                ) : (
                  <p className="text-gray-600">Getting your location...</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
