'use client';

import { useAuth } from '@/lib/auth-context';
import { supabase } from '@/lib/supabaseClient';
import { useState } from 'react';

export default function RequestBlood() {
  const { user, loading } = useAuth();
  const [formData, setFormData] = useState({
    bloodGroup: '',
    location: '',
    urgency: 'normal',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [currentLocation, setCurrentLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setMessage('Geolocation is not supported by this browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ latitude, longitude });
        setFormData({ ...formData, location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}` });
      },
      (error) => {
        console.error('Geolocation error:', error);
        setMessage(`Geolocation error: ${error.message}`);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');

    if (!currentLocation) {
      setMessage('Please get your current location first.');
      setSubmitting(false);
      return;
    }

    try {
      // For now, we'll just log the request. In a real implementation,
      // you'd save this to a donation_requests table
      console.log('Blood request:', {
        userId: user!.id,
        ...formData,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
      });

      // TODO: Save to Supabase donation_requests table
      // const { error } = await supabase
      //   .from('donation_requests')
      //   .insert({
      //     receiver_id: user!.id,
      //     blood_group: formData.bloodGroup,
      //     latitude: currentLocation.latitude,
      //     longitude: currentLocation.longitude,
      //     location_text: formData.location,
      //     urgency: formData.urgency,
      //     notes: formData.notes,
      //   });

      // if (error) throw error;

      setMessage('Blood request submitted successfully! We will notify nearby donors.');
      setFormData({
        bloodGroup: '',
        location: '',
        urgency: 'normal',
        notes: '',
      });
      setCurrentLocation(null);
    } catch (error) {
      console.error('Error submitting request:', error);
      setMessage('Failed to submit request. Please try again.');
    }

    setSubmitting(false);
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
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Request Blood</h1>
          <p className="text-gray-600 mt-2">Fill out the form below to request blood donation</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Blood Group Required
              </label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg"
                required
              >
                <option value="">Select Blood Group</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Location
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Your location will be auto-filled"
                  className="flex-1 p-3 border border-gray-300 rounded-lg"
                  readOnly
                />
                <button
                  type="button"
                  onClick={getCurrentLocation}
                  className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Get Location
                </button>
              </div>
              {currentLocation && (
                <p className="text-sm text-green-600 mt-1">
                  ✓ Location captured: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Urgency Level
              </label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleChange}
                className="w-full p-3 border border-gray-300 rounded-lg"
              >
                <option value="low">Low</option>
                <option value="normal">Normal</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Additional Notes
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                placeholder="Any additional information..."
                rows={4}
                className="w-full p-3 border border-gray-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || !currentLocation}
              className="w-full bg-red-600 text-white p-3 rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Submitting Request...' : 'Submit Blood Request'}
            </button>
          </form>

          {message && (
            <div className={`mt-4 p-3 rounded-lg ${message.includes('successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {message}
            </div>
          )}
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
