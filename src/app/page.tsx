'use client';

import { useAuth } from '@/lib/auth-context';

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (user) {
    return (
      <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-8">
        <h1 className="text-4xl font-bold text-red-600 mb-4">Welcome back!</h1>
        <p className="text-lg text-gray-700 mb-8">You&apos;re logged in as {user.email}</p>
        <div className="flex gap-4">
          <a
            href="/find-donors"
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 transition"
          >
            Find Donors
          </a>
          <a
            href="/dashboard"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
          >
            Go to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-red-50 flex flex-col items-center justify-center p-8">
      <h1 className="text-4xl font-bold text-red-600 mb-4">Blood Donation Platform</h1>
      <p className="text-lg text-gray-700 mb-8 text-center max-w-2xl">
        Connect donors and receivers in need. Find blood donors near you and save lives.
      </p>
      <div className="flex gap-4">
        <a
          href="/signup"
          className="bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition"
        >
          Get Started
        </a>
        <a
          href="/login"
          className="bg-white text-red-600 border border-red-600 px-6 py-3 rounded-lg hover:bg-red-100 transition"
        >
          Login
        </a>
      </div>
    </div>
  );
}
