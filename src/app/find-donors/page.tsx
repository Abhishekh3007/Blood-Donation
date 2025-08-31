'use client';

import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';

interface Donor {
  user_id: string;
  full_name: string;
  blood_group: string;
  phone_number: string;
  distance_meters: number;
}

export default function FindDonors() {
  const { user, loading } = useAuth();
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loadingDonors, setLoadingDonors] = useState(false);
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationError, setLocationError] = useState<string>('');
  const [searchRadius, setSearchRadius] = useState<number>(50000); // 50km default

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by this browser.');
      return;
    }

    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ latitude, longitude });
      },
      (error) => {
        console.error('Geolocation error:', error);
        setLocationError(`Geolocation error: ${error.message}`);
      },
      { enableHighAccuracy: true }
    );
  };

  const findNearbyDonors = async () => {
    if (!currentLocation) {
      setLocationError('Please get your location first.');
      return;
    }

    setLoadingDonors(true);
    try {
      const { data, error } = await supabase.rpc('find_nearby_donors', {
        user_lat: currentLocation.latitude,
        user_long: currentLocation.longitude,
        search_radius_meters: searchRadius,
      });

      if (error) {
        console.error('Error finding donors:', error);
        setLocationError('Failed to find donors. Please try again.');
      } else {
        setDonors(data || []);
        setLocationError('');
      }
    } catch (error) {
      console.error('Error calling find_nearby_donors:', error);
      setLocationError('Failed to find donors. Please try again.');
    }
    setLoadingDonors(false);
  };

  const formatDistance = (meters: number) => {
    if (meters < 1000) {
      return `${Math.round(meters)}m`;
    } else {
      return `${(meters / 1000).toFixed(1)}km`;
    }
  };

  const callDonor = (phoneNumber: string) => {
    window.location.href = `tel:${phoneNumber}`;
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (!user) {
    window.location.href = '/login';
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Find Nearby Donors</h1>
          <p className="text-gray-600 mt-2">Locate blood donors in your area</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Location
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentLocation ? `${currentLocation.latitude.toFixed(6)}, ${currentLocation.longitude.toFixed(6)}` : ''}
                  placeholder="Click 'Get My Location' to find donors"
                  className="flex-1 p-3 border border-gray-300 rounded-lg"
                  readOnly
                />
                <button
                  onClick={getCurrentLocation}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  📍 Get My Location
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Search Radius
              </label>
              <select
                value={searchRadius}
                onChange={(e) => setSearchRadius(Number(e.target.value))}
                className="p-3 border border-gray-300 rounded-lg"
              >
                <option value={10000}>10 km</option>
                <option value={25000}>25 km</option>
                <option value={50000}>50 km</option>
                <option value={100000}>100 km</option>
              </select>
            </div>

            <button
              onClick={findNearbyDonors}
              disabled={!currentLocation || loadingDonors}
              className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loadingDonors ? 'Searching...' : '🔍 Find Donors'}
            </button>
          </div>

          {locationError && (
            <div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg">
              {locationError}
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold">Nearby Donors</h2>
            <p className="text-gray-600 text-sm mt-1">
              {donors.length} donor{donors.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <div className="divide-y divide-gray-200">
            {donors.length === 0 ? (
              <div className="p-6 text-center text-gray-500">
                {currentLocation ? 'No donors found in your area. Try increasing the search radius.' : 'Get your location and search for donors.'}
              </div>
            ) : (
              donors.map((donor) => (
                <div key={donor.user_id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{donor.full_name}</h3>
                      <p className="text-sm text-gray-600">
                        Blood Group: <span className="font-semibold text-red-600">{donor.blood_group}</span>
                      </p>
                      <p className="text-sm text-gray-600">
                        Distance: <span className="font-semibold">{formatDistance(donor.distance_meters)}</span>
                      </p>
                    </div>
                    <button
                      onClick={() => callDonor(donor.phone_number)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
                    >
                      📞 Call {donor.phone_number}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="mt-6 text-center">
          <a href="/dashboard" className="text-red-600 hover:underline">
            Back to Dashboard
          </a>
        </div>
      </div>
    </div>
  );
}
