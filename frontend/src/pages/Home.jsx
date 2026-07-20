import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, Activity, ShieldAlert, CheckCircle } from 'lucide-react';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary-900 via-primary-850 to-dark-900 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(34,197,94,0.15),transparent_50%)]" />
        <div className="relative max-w-5xl mx-auto text-center space-y-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary-500/20 text-primary-300 border border-primary-500/30">
            🐾 Active Stray Rescue Network
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            Saving Strays, Building Families,{' '}
            <span className="bg-gradient-to-r from-primary-400 to-emerald-400 bg-clip-text text-transparent">
              One Life at a Time
            </span>
          </h1>
          <p className="text-lg sm:text-xl text-dark-200 max-w-2xl mx-auto leading-relaxed">
            Report stray animals in critical distress, coordinate rapid rescue operations, and connect loving adopters with rescued animals.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-4">
            <Link
              to="/report-rescue"
              className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl shadow-lg shadow-red-500/20 hover:shadow-red-500/30 active:scale-95 transition"
            >
              Report Animal in Distress 🚨
            </Link>
            <Link
              to="/adopt"
              className="px-8 py-4 bg-white hover:bg-dark-50 text-dark-900 font-bold rounded-2xl shadow-lg active:scale-95 transition"
            >
              Browse Adoption Catalog
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section className="py-16 bg-white px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <h2 className="text-3xl font-extrabold text-dark-900">How StrayCare Works</h2>
            <p className="text-lg text-dark-500">
              Our platform coordinates the rescue cycle from initial distress report to post-adoption care.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            {/* Step 1 */}
            <div className="p-8 rounded-2xl border border-dark-100 bg-dark-50/50 hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 mb-6">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-dark-900 mb-3">1. Report Incident</h3>
              <p className="text-dark-600 leading-relaxed text-sm">
                General users can report injured or stray animals. Pin the location on a map, add severity, upload images, and submit.
              </p>
            </div>

            {/* Step 2 */}
            <div className="p-8 rounded-2xl border border-dark-100 bg-dark-50/50 hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 mb-6">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-dark-900 mb-3">2. Rapid Dispatch & Care</h3>
              <p className="text-dark-600 leading-relaxed text-sm">
                NGO admins assign cases to field agents, track real-time locations, treat injuries, and move recovered animals to safety.
              </p>
            </div>

            {/* Step 3 */}
            <div className="p-8 rounded-2xl border border-dark-100 bg-dark-50/50 hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 mb-6">
                <Heart className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-dark-900 mb-3">3. List & Adopt</h3>
              <p className="text-dark-600 leading-relaxed text-sm">
                Rescued animals are cataloged for adoption. Users submit adoption applications, undergo home checks, and finalize adoptions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Statistics Banner */}
      <section className="bg-dark-900 text-white py-12 px-4 sm:px-6 lg:px-8 border-t border-dark-800 mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <span className="block text-4xl font-extrabold text-primary-400">1,250+</span>
            <span className="text-sm font-semibold text-dark-400 mt-1">Animals Rescued</span>
          </div>
          <div>
            <span className="block text-4xl font-extrabold text-primary-400">480+</span>
            <span className="text-sm font-semibold text-dark-400 mt-1">Successful Adoptions</span>
          </div>
          <div>
            <span className="block text-4xl font-extrabold text-primary-400">12+</span>
            <span className="text-sm font-semibold text-dark-400 mt-1">Partner NGOs</span>
          </div>
          <div>
            <span className="block text-4xl font-extrabold text-primary-400">30m</span>
            <span className="text-sm font-semibold text-dark-400 mt-1">Average Response Time</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
