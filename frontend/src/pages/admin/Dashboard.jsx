import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import Pagination from '../../components/common/Pagination';
import { 
  Users, ShieldAlert, Heart, Calendar, 
  MapPin, ClipboardCheck, ArrowRight, UserPlus, 
  PlusCircle, RefreshCcw, Check, X 
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [stats, setStats] = useState({
    totalRescues: 0,
    pendingRescues: 0,
    completedRescues: 0,
    totalAnimals: 0,
    adoptableAnimals: 0,
    adoptedCount: 0,
    pendingAdoptions: 0
  });

  const [activeSection, setActiveSection] = useState('rescues'); // 'rescues' | 'adoptions' | 'users'
  const [loading, setLoading] = useState(true);

  // List data states
  const [rescues, setRescues] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [agents, setAgents] = useState([]);

  // Pagination states
  const [rescuePage, setRescuePage] = useState(1);
  const [rescuePagesCount, setRescuePagesCount] = useState(1);

  // Modal active states
  const [activeModal, setActiveModal] = useState(null); // 'status' | 'assign' | 'create-animal' | 'review-adoption' | null
  const [targetItem, setTargetItem] = useState(null);

  // Form states for modals
  const [statusUpdate, setStatusUpdate] = useState({ status: 'assigned', note: '' });
  const [assignedAgentId, setAssignedAgentId] = useState('');
  const [animalForm, setAnimalForm] = useState({
    name: '',
    species: 'dog',
    breed: '',
    ageGroup: 'young',
    gender: 'male',
    vaccination: 'none',
    sterilization: false,
    specialNeeds: '',
    description: '',
    rescueRequestRef: ''
  });
  const [adoptionReview, setAdoptionReview] = useState({ status: 'approved', message: '' });

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats');
      setStats(res.data.stats);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRescues = async () => {
    try {
      const res = await api.get(`/rescues?page=${rescuePage}&limit=6`);
      setRescues(res.data.data);
      setRescuePagesCount(res.data.pages || 1);
    } catch (err) {
      showNotification('Failed to fetch rescue requests', 'error');
    }
  };

  const fetchAdoptions = async () => {
    try {
      const res = await api.get('/adoptions');
      setAdoptions(res.data.data);
    } catch (err) {
      showNotification('Failed to fetch adoption applications', 'error');
    }
  };

  const fetchUsersAndAgents = async () => {
    try {
      const res = await api.get('/admin/users');
      setUsersList(res.data.users);
      setAgents(res.data.users.filter(u => u.role === 'agent'));
    } catch (err) {
      console.error(err);
    }
  };

  const loadAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchStats(),
      fetchRescues(),
      fetchAdoptions(),
      fetchUsersAndAgents()
    ]);
    setLoading(false);
  };

  useEffect(() => {
    loadAllData();
  }, [rescuePage]);

  // Handle Rescue Status Change
  const handleOpenStatusModal = (rescue) => {
    setTargetItem(rescue);
    setStatusUpdate({ status: rescue.status, note: '' });
    setActiveModal('status');
  };

  const submitStatusUpdate = async (e) => {
    e.preventDefault();
    console.log('Submitting status update:', { targetId: targetItem._id, statusUpdate, userRole: user?.role });
    try {
      await api.patch(`/rescues/${targetItem._id}/status`, statusUpdate);
      showNotification('Rescue case status updated successfully', 'success');
      setActiveModal(null);
      loadAllData();
    } catch (err) {
      console.error('Status update error:', err.response?.data);
      showNotification(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  // Handle Agent Assignment
  const handleOpenAssignModal = (rescue) => {
    setTargetItem(rescue);
    setAssignedAgentId(rescue.assignedAgent?._id || '');
    setActiveModal('assign');
  };

  const submitAgentAssignment = async (e) => {
    e.preventDefault();
    if (!assignedAgentId) {
      showNotification('Please select a rescue agent', 'warning');
      return;
    }

    console.log('Submitting agent assignment:', { targetId: targetItem._id, agentId: assignedAgentId, userRole: user?.role });
    try {
      await api.patch(`/rescues/${targetItem._id}/assign`, { agentId: assignedAgentId });
      showNotification('Rescue agent assigned successfully', 'success');
      setActiveModal(null);
      loadAllData();
    } catch (err) {
      console.error('Agent assignment error:', err.response?.data);
      showNotification(err.response?.data?.message || 'Assignment failed', 'error');
    }
  };

  // Handle Listing Animal Profile
  const handleOpenAnimalModal = (rescue) => {
    setTargetItem(rescue);
    setAnimalForm({
      name: '',
      species: 'dog',
      breed: '',
      ageGroup: 'young',
      gender: 'male',
      vaccination: 'none',
      sterilization: false,
      specialNeeds: '',
      description: `Friendly animal rescued from ${rescue.location.address}.`,
      rescueRequestRef: rescue._id
    });
    setActiveModal('create-animal');
  };

  const submitAnimalListing = async (e) => {
    e.preventDefault();
    try {
      await api.post('/animals', animalForm);
      showNotification(`${animalForm.name} catalog profile listed successfully!`, 'success');
      setActiveModal(null);
      loadAllData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Failed to list animal', 'error');
    }
  };

  // Handle Adoption application review
  const handleOpenAdoptionReviewModal = (app) => {
    setTargetItem(app);
    setAdoptionReview({ status: 'approved', message: '' });
    setActiveModal('review-adoption');
  };

  const submitAdoptionReview = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/adoptions/${targetItem._id}/status`, adoptionReview);
      showNotification(`Adoption application status set to ${adoptionReview.status}`, 'success');
      setActiveModal(null);
      loadAllData();
    } catch (err) {
      showNotification(err.response?.data?.message || 'Review submission failed', 'error');
    }
  };

  // Promote User to agent helper
  const promoteUserToAgent = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: 'agent' });
      showNotification('User promoted to Rescue Agent', 'success');
      loadAllData();
    } catch (err) {
      showNotification('Promotion action failed', 'error');
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setAnimalForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className="flex justify-between items-center border-b border-dark-100 pb-5">
        <div>
          <h2 className="text-2xl font-extrabold text-dark-900">NGO Control Center</h2>
          <p className="text-sm text-dark-500 mt-1">Manage rescue cases, dispatch teams, and approve adoptions.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setTargetItem(null);
              setAnimalForm({
                name: '',
                species: 'dog',
                breed: '',
                ageGroup: 'young',
                gender: 'male',
                vaccination: 'none',
                sterilization: false,
                specialNeeds: '',
                description: '',
                rescueRequestRef: ''
              });
              setActiveModal('create-animal');
            }}
            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-bold transition"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Animal</span>
          </button>
          <button
            onClick={loadAllData}
            className="p-2 border border-dark-300 rounded-lg text-dark-700 hover:bg-dark-50 transition"
            title="Refresh Dashboard"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Statistics Cards Grids */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Stat 1 */}
        <div className="bg-white p-6 rounded-xl border border-dark-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 flex items-center justify-center text-red-600 shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-bold text-dark-500 uppercase">Emergency Rescues</span>
            <span className="text-2xl font-extrabold text-dark-900">{stats.totalRescues}</span>
            <span className="text-xs text-dark-400 block mt-0.5">{stats.pendingRescues} Active Cases</span>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-white p-6 rounded-xl border border-dark-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center text-primary-600 shrink-0">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-bold text-dark-500 uppercase">Adoptable Animals</span>
            <span className="text-2xl font-extrabold text-dark-900">{stats.adoptableAnimals}</span>
            <span className="text-xs text-dark-400 block mt-0.5">{stats.adoptedCount} Adopted total</span>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-white p-6 rounded-xl border border-dark-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-bold text-dark-500 uppercase">Applications Queue</span>
            <span className="text-2xl font-extrabold text-dark-900">{stats.pendingAdoptions}</span>
            <span className="text-xs text-dark-400 block mt-0.5">Pending Review</span>
          </div>
        </div>

        {/* Stat 4 */}
        <div className="bg-white p-6 rounded-xl border border-dark-100 shadow-xs flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-xs font-bold text-dark-500 uppercase">Registered Agents</span>
            <span className="text-2xl font-extrabold text-dark-900">{agents.length}</span>
            <span className="text-xs text-dark-400 block mt-0.5">Active field responders</span>
          </div>
        </div>
      </div>

      {/* Nav Tabs Section */}
      <div className="space-y-4">
        <div className="border-b border-dark-200">
          <nav className="flex gap-6" aria-label="Sections">
            <button
              onClick={() => setActiveSection('rescues')}
              className={`pb-4 text-sm font-bold border-b-2 transition-all ${
                activeSection === 'rescues'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-dark-500 hover:text-dark-700'
              }`}
            >
              Active Rescues ({rescues.length})
            </button>
            <button
              onClick={() => setActiveSection('adoptions')}
              className={`pb-4 text-sm font-bold border-b-2 transition-all ${
                activeSection === 'adoptions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-dark-500 hover:text-dark-700'
              }`}
            >
              Adoption Applications ({adoptions.length})
            </button>
            <button
              onClick={() => setActiveSection('users')}
              className={`pb-4 text-sm font-bold border-b-2 transition-all ${
                activeSection === 'users'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-dark-500 hover:text-dark-700'
              }`}
            >
              Manage Users ({usersList.length})
            </button>
          </nav>
        </div>

        {/* Section Contents */}
        {loading ? (
          <Loader size="large" />
        ) : activeSection === 'rescues' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {rescues.map((rescue) => (
                <div key={rescue._id} className="bg-white rounded-xl border border-dark-100 shadow-xs p-5 flex flex-col justify-between gap-4">
                  <div className="flex gap-4">
                    <img
                      src={rescue.images[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800'}
                      alt="Rescue"
                      className="w-20 h-20 object-cover rounded-lg bg-dark-100 shrink-0"
                    />
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-dark-400 capitalize">
                          Severity: <span className={rescue.severity === 'critical' ? 'text-red-600 font-bold' : 'text-dark-600'}>{rescue.severity}</span>
                        </span>
                        <StatusBadge status={rescue.status} />
                      </div>
                      <h4 className="text-sm font-bold text-dark-900 truncate leading-snug">{rescue.description}</h4>
                      <p className="text-xs text-dark-500 flex items-center gap-1"><MapPin className="w-3.5 h-3.5 shrink-0" />{rescue.location.address}</p>
                      {rescue.assignedAgent && (
                        <p className="text-xs font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded-md inline-block">
                          Assigned: {rescue.assignedAgent.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-dark-100 justify-end">
                    <button
                      onClick={() => handleOpenAssignModal(rescue)}
                      className="px-3 py-1.5 border border-dark-300 rounded-lg text-xs font-bold text-dark-700 hover:bg-dark-50"
                    >
                      Assign Agent
                    </button>
                    <button
                      onClick={() => handleOpenStatusModal(rescue)}
                      className="px-3 py-1.5 border border-dark-300 rounded-lg text-xs font-bold text-dark-700 hover:bg-dark-50"
                    >
                      Update Status
                    </button>
                    {rescue.status === 'rescued' && (
                      <button
                        onClick={() => handleOpenAnimalModal(rescue)}
                        className="px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold flex items-center gap-1"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        List for Adoption
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <Pagination
              currentPage={rescuePage}
              totalPages={rescuePagesCount}
              onPageChange={setRescuePage}
            />
          </div>
        ) : activeSection === 'adoptions' ? (
          adoptions.length === 0 ? (
            <div className="text-center py-12 bg-white border border-dark-100 rounded-xl">
              <p className="text-sm text-dark-500 font-semibold">No adoption requests in queue.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-dark-100 overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead className="bg-dark-50 border-b border-dark-150 font-bold text-dark-600 text-xs uppercase">
                    <tr>
                      <th className="px-6 py-4">Applicant</th>
                      <th className="px-6 py-4">Pet Applied</th>
                      <th className="px-6 py-4">Arrangement</th>
                      <th className="px-6 py-4 text-center">Status</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                    {adoptions.map((app) => (
                      <tr key={app._id} className="hover:bg-dark-50/50">
                        <td className="px-6 py-4">
                          <div className="text-dark-900 font-bold">{app.adopter?.name}</div>
                          <div className="text-xs text-dark-400">{app.adopter?.phone}</div>
                        </td>
                        <td className="px-6 py-4 capitalize">{app.animal?.name || 'Unnamed Pet'}</td>
                        <td className="px-6 py-4 capitalize text-xs">{app.questionnaire.livingArrangement.replace('-', ' ')}</td>
                        <td className="px-6 py-4 text-center">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-6 py-4 text-right">
                          {app.status === 'submitted' && (
                            <button
                              onClick={() => handleOpenAdoptionReviewModal(app)}
                              className="px-3.5 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-xs font-bold transition"
                            >
                              Review App
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )
        ) : (
          /* Users list */
          <div className="bg-white rounded-xl border border-dark-100 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead className="bg-dark-50 border-b border-dark-150 font-bold text-dark-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-4">Name</th>
                    <th className="px-6 py-4">Email</th>
                    <th className="px-6 py-4 text-center">Role</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                  {usersList.map((usr) => (
                    <tr key={usr._id} className="hover:bg-dark-50/50">
                      <td className="px-6 py-4 font-bold text-dark-900">{usr.name}</td>
                      <td className="px-6 py-4">{usr.email}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${
                          usr.role === 'admin' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                          usr.role === 'agent' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                          'bg-dark-50 text-dark-700 border-dark-200'
                        }`}>
                          {usr.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        {usr.role === 'user' && (
                          <button
                            onClick={() => promoteUserToAgent(usr._id)}
                            className="px-3 py-1.5 border border-dark-300 rounded-lg text-xs font-bold text-dark-750 hover:bg-dark-50 inline-flex items-center gap-1"
                          >
                            <UserPlus className="w-3.5 h-3.5 text-primary-600" />
                            Promote to Agent
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal 1: Status Updates */}
      <Modal
        isOpen={activeModal === 'status'}
        onClose={() => setActiveModal(null)}
        title="Update Rescue Request Status"
      >
        <form onSubmit={submitStatusUpdate} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Select Status</label>
            <select
              value={statusUpdate.status}
              onChange={(e) => setStatusUpdate({ ...statusUpdate, status: e.target.value })}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
            >
              <option value="reported">Reported</option>
              <option value="assigned">Assigned</option>
              <option value="in-progress">In Progress</option>
              <option value="rescued">Rescued (Moves to shelter)</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Add Log Note</label>
            <textarea
              value={statusUpdate.note}
              onChange={(e) => setStatusUpdate({ ...statusUpdate, note: e.target.value })}
              placeholder="E.g. Treatment started on site, moving to central shelter base..."
              rows={3}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition"
          >
            Update Case Record
          </button>
        </form>
      </Modal>

      {/* Modal 2: Assign Agent */}
      <Modal
        isOpen={activeModal === 'assign'}
        onClose={() => setActiveModal(null)}
        title="Assign Rescue Agent"
      >
        <form onSubmit={submitAgentAssignment} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Select Field Agent</label>
            <select
              value={assignedAgentId}
              onChange={(e) => setAssignedAgentId(e.target.value)}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
            >
              <option value="">Select Agent</option>
              {agents.map(ag => (
                <option key={ag._id} value={ag._id}>{ag.name} ({ag.phone})</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition"
          >
            Assign Agent & Alert Case
          </button>
        </form>
      </Modal>

      {/* Modal 3: List for Adoption */}
      <Modal
        isOpen={activeModal === 'create-animal'}
        onClose={() => setActiveModal(null)}
        title="Register Rescued Animal for Adoption"
      >
        <form onSubmit={submitAnimalListing} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Animal Name</label>
              <input
                type="text"
                name="name"
                value={animalForm.name}
                onChange={handleInputChange}
                placeholder="E.g., Sheru"
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Species</label>
              <select
                name="species"
                value={animalForm.species}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
              >
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="bird">Bird</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Breed</label>
              <input
                type="text"
                name="breed"
                value={animalForm.breed}
                onChange={handleInputChange}
                placeholder="Indie Mixed"
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Age Group</label>
              <select
                name="ageGroup"
                value={animalForm.ageGroup}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
              >
                <option value="puppy/kitten">Puppy/Kitten</option>
                <option value="young">Young</option>
                <option value="adult">Adult</option>
                <option value="senior">Senior</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Gender</label>
              <select
                name="gender"
                value={animalForm.gender}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
              >
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="unknown">Unknown</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Vaccination Status</label>
              <select
                name="vaccination"
                value={animalForm.vaccination}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
              >
                <option value="none">None</option>
                <option value="partial">Partial</option>
                <option value="fully">Fully</option>
              </select>
            </div>

            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                name="sterilization"
                id="sterilization"
                checked={animalForm.sterilization}
                onChange={handleInputChange}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-dark-300 rounded"
              />
              <label htmlFor="sterilization" className="text-xs font-bold text-dark-700">
                Spayed / Neutered
              </label>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Special Medical Needs</label>
            <input
              type="text"
              name="specialNeeds"
              value={animalForm.specialNeeds}
              onChange={handleInputChange}
              placeholder="Describe details if any special needs exist..."
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Adoption Description</label>
            <textarea
              name="description"
              value={animalForm.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition"
          >
            Create adoptable listing
          </button>
        </form>
      </Modal>

      {/* Modal 4: Review Adoption Application */}
      <Modal
        isOpen={activeModal === 'review-adoption'}
        onClose={() => setActiveModal(null)}
        title="Review Adoption Application"
      >
        {targetItem && (
          <form onSubmit={submitAdoptionReview} className="space-y-4">
            <div className="bg-dark-50 p-4 rounded-xl border border-dark-150 text-xs font-semibold text-dark-700 space-y-2">
              <h4 className="font-extrabold text-dark-900 border-b border-dark-200 pb-1 uppercase tracking-wider">Application Summary</h4>
              <p>Applicant: <span className="text-dark-900">{targetItem.adopter?.name}</span></p>
              <p>Arrangement: <span className="text-dark-900 capitalize">{targetItem.questionnaire.livingArrangement.replace('-', ' ')}</span></p>
              <p>Household Members: <span className="text-dark-900">{targetItem.questionnaire.householdMembers}</span></p>
              <p>Pet Experience: <span className="text-dark-900">{targetItem.questionnaire.petExperience}</span></p>
              <p>Hours Animal Alone: <span className="text-dark-900">{targetItem.questionnaire.workingHoursPerDay} hrs</span></p>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Review Outcome Decision</label>
              <select
                value={adoptionReview.status}
                onChange={(e) => setAdoptionReview({ ...adoptionReview, status: e.target.value })}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
              >
                <option value="approved">Approve Application</option>
                <option value="rejected">Reject Application</option>
                <option value="under-review">Under Review</option>
                <option value="home-visit-scheduled">Schedule Home Visit</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Notes to applicant</label>
              <textarea
                value={adoptionReview.message}
                onChange={(e) => setAdoptionReview({ ...adoptionReview, message: e.target.value })}
                placeholder="Add comments sent directly to the applicant's feed..."
                rows={3}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition"
            >
              Submit Application Review
            </button>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminDashboard;
