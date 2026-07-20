import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import Loader from '../../components/common/Loader';
import { User, Phone, Mail, Home, Info, AlertTriangle } from 'lucide-react';

const UserDashboard = () => {
  const { user, refreshProfile } = useAuth();
  const { showNotification } = useNotification();

  const [rescues, setRescues] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [loadingLists, setLoadingLists] = useState(true);
  const [activeTab, setActiveTab] = useState('rescues'); // 'rescues' | 'adoptions'

  // Modal details trackers
  const [selectedItem, setSelectedItem] = useState(null);

  const fetchDashboardData = async () => {
    setLoadingLists(true);
    try {
      const [rescuesRes, adoptionsRes] = await Promise.all([
        api.get('/rescues/my-reports'),
        api.get('/adoptions/my-requests')
      ]);
      setRescues(rescuesRes.data.data);
      setAdoptions(adoptionsRes.data.data);
      await refreshProfile();
    } catch (err) {
      showNotification('Failed to fetch dashboard data lists', 'error');
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Profile Overview Banner */}
      {user && (
        <div className="bg-white rounded-2xl border border-dark-100 shadow-sm p-6 sm:p-8 flex flex-col md:flex-row md:items-center gap-6 justify-between animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-bold">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl font-extrabold text-dark-900">{user.name}</h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-dark-500 font-semibold">
                <span className="flex items-center gap-1"><Mail className="w-4 h-4 text-dark-400" />{user.email}</span>
                <span className="flex items-center gap-1"><Phone className="w-4 h-4 text-dark-400" />{user.phone}</span>
              </div>
            </div>
          </div>

          <div className="border-t md:border-t-0 md:border-l border-dark-100 pt-4 md:pt-0 md:pl-6 space-y-1 flex-1 max-w-sm">
            <h4 className="text-xs font-bold text-dark-400 uppercase tracking-wider flex items-center gap-1">
              <Home className="w-3.5 h-3.5" />
              <span>Registered Address</span>
            </h4>
            <p className="text-sm font-semibold text-dark-700 leading-relaxed">
              {user.address?.street ? (
                `${user.address.street}, ${user.address.city}, ${user.address.state} - ${user.address.zipCode}`
              ) : (
                <span className="text-amber-600 flex items-center gap-1 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  Address required prior to adoption approvals.
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Tabs list */}
      <div className="space-y-4">
        <div className="border-b border-dark-200">
          <nav className="flex gap-6" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('rescues')}
              className={`pb-4 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'rescues'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-dark-500 hover:text-dark-700 hover:border-dark-300'
              }`}
            >
              My Rescue Reports ({rescues.length})
            </button>
            <button
              onClick={() => setActiveTab('adoptions')}
              className={`pb-4 text-sm font-bold border-b-2 transition-all ${
                activeTab === 'adoptions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-dark-500 hover:text-dark-700 hover:border-dark-300'
              }`}
            >
              My Adoption Applications ({adoptions.length})
            </button>
          </nav>
        </div>

        {/* Tab content */}
        {loadingLists ? (
          <Loader size="large" />
        ) : activeTab === 'rescues' ? (
          rescues.length === 0 ? (
            <div className="text-center py-12 bg-white border border-dark-100 rounded-xl space-y-3">
              <span className="text-3xl">📝</span>
              <h4 className="text-lg font-bold text-dark-900">You haven't reported any cases</h4>
              <p className="text-sm text-dark-500">Report stray animals in distress to alert local rescue services.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
              {rescues.map((rescue) => (
                <div key={rescue._id} className="bg-white rounded-xl border border-dark-100 shadow-xs overflow-hidden flex flex-col justify-between p-5 gap-4">
                  <div className="flex gap-4">
                    <img
                      src={rescue.images[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800'}
                      alt="Rescue Case"
                      className="w-20 h-20 object-cover rounded-lg bg-dark-100"
                    />
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className="text-xs font-semibold text-dark-400">
                          Reported: {new Date(rescue.createdAt).toLocaleDateString()}
                        </span>
                        <StatusBadge status={rescue.status} />
                      </div>
                      <p className="text-sm font-bold text-dark-800 line-clamp-2">{rescue.description}</p>
                      <p className="text-xs text-dark-500 truncate">{rescue.location.address}</p>
                    </div>
                  </div>

                  {rescue.progressNotes?.length > 0 && (
                    <div className="bg-dark-50 p-3 rounded-lg border border-dark-100 text-xs text-dark-600 flex gap-2 items-start">
                      <Info className="w-4 h-4 text-primary-500 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-bold">Latest NGO Note:</span>{' '}
                        {rescue.progressNotes[rescue.progressNotes.length - 1].note}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
        ) : adoptions.length === 0 ? (
          <div className="text-center py-12 bg-white border border-dark-100 rounded-xl space-y-3">
            <span className="text-3xl">❤️</span>
            <h4 className="text-lg font-bold text-dark-900">No active adoption applications</h4>
            <p className="text-sm text-dark-500">Adopt a rescued pet today to complete their journey.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
            {adoptions.map((app) => (
              <div key={app._id} className="bg-white rounded-xl border border-dark-100 shadow-xs overflow-hidden flex flex-col justify-between p-5 gap-4">
                <div className="flex gap-4">
                  <img
                    src={app.animal?.images[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800'}
                    alt={app.animal?.name || 'Pet'}
                    className="w-20 h-20 object-cover rounded-lg bg-dark-100"
                  />
                  <div className="space-y-1 flex-1">
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="text-lg font-bold text-dark-900">{app.animal?.name || 'Unnamed Pet'}</h4>
                      <StatusBadge status={app.status} />
                    </div>
                    <p className="text-xs text-dark-400 capitalize font-semibold">{app.animal?.species || 'Animal'}</p>
                    <p className="text-xs font-semibold text-dark-500">
                      Submitted: {new Date(app.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {app.comments?.length > 0 && (
                  <div className="bg-dark-50 p-3 rounded-lg border border-dark-100 text-xs text-dark-600 space-y-1">
                    <span className="font-bold block text-dark-700">Application Comments:</span>
                    {app.comments.map((c, idx) => (
                      <p key={idx} className="pl-2 border-l border-primary-500">
                        {c.message}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
