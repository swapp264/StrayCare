import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import Loader from '../../components/common/Loader';
import { Search, SlidersHorizontal, Heart, ShieldAlert, CheckCircle2 } from 'lucide-react';

const BrowseAnimals = () => {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [species, setSpecies] = useState('');
  const [gender, setGender] = useState('');
  const [ageGroup, setAgeGroup] = useState('');

  // Adoption modal state
  const [selectedAnimal, setSelectedAnimal] = useState(null);
  const [questionnaire, setQuestionnaire] = useState({
    livingArrangement: 'own-apartment',
    landlordPermission: true,
    householdMembers: 1,
    petExperience: '',
    workingHoursPerDay: 4
  });
  const [submittingApp, setSubmittingApp] = useState(false);

  const fetchAnimals = async () => {
    setLoading(true);
    try {
      const params = { status: 'ready-for-adoption' };
      if (species) params.species = species;
      if (gender) params.gender = gender;
      if (ageGroup) params.ageGroup = ageGroup;
      if (search) params.search = search;

      const res = await api.get('/animals', { params });
      setAnimals(res.data.data);
    } catch (err) {
      showNotification('Failed to fetch adoptable animals list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimals();
  }, [species, gender, ageGroup]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAnimals();
  };

  const handleOpenAdoptionModal = (animal) => {
    if (!user) {
      showNotification('Please register or sign in to submit an adoption application', 'warning');
      return;
    }
    setSelectedAnimal(animal);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setQuestionnaire((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleAdoptionSubmit = async (e) => {
    e.preventDefault();
    setSubmittingApp(true);
    try {
      await api.post('/adoptions', {
        animalId: selectedAnimal._id,
        questionnaire
      });
      showNotification('Adoption application submitted successfully! Under review.', 'success');
      setSelectedAnimal(null);
      // Reset questionnaire
      setQuestionnaire({
        livingArrangement: 'own-apartment',
        landlordPermission: true,
        householdMembers: 1,
        petExperience: '',
        workingHoursPerDay: 4
      });
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to submit application';
      showNotification(errMsg, 'error');
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-dark-100 pb-5 gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-dark-900">Rescued Animals Looking for Homes</h2>
          <p className="text-sm text-dark-500 mt-1">Browse and submit an application to bring a rescued animal home.</p>
        </div>
      </div>

      {/* Filter and search bar */}
      <div className="bg-white p-4 rounded-xl border border-dark-100 shadow-sm flex flex-col gap-4">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-400">
              <Search className="w-5 h-5" />
            </span>
            <input
              type="text"
              placeholder="Search by name, breed, description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-2 border border-dark-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 bg-dark-800 hover:bg-dark-950 text-white rounded-lg text-sm font-semibold transition"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-3 text-sm">
          <div className="flex items-center gap-1.5 text-dark-500 pr-2 border-r border-dark-200">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters:</span>
          </div>

          {/* Species */}
          <select
            value={species}
            onChange={(e) => setSpecies(e.target.value)}
            className="px-3 py-1.5 border border-dark-300 rounded-lg bg-white focus:outline-none text-xs"
          >
            <option value="">All Species</option>
            <option value="dog">Dogs</option>
            <option value="cat">Cats</option>
            <option value="bird">Birds</option>
            <option value="other">Other</option>
          </select>

          {/* Gender */}
          <select
            value={gender}
            onChange={(e) => setGender(e.target.value)}
            className="px-3 py-1.5 border border-dark-300 rounded-lg bg-white focus:outline-none text-xs"
          >
            <option value="">All Genders</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
          </select>

          {/* Age Group */}
          <select
            value={ageGroup}
            onChange={(e) => setAgeGroup(e.target.value)}
            className="px-3 py-1.5 border border-dark-300 rounded-lg bg-white focus:outline-none text-xs"
          >
            <option value="">All Ages</option>
            <option value="puppy/kitten">Puppy / Kitten</option>
            <option value="young">Young</option>
            <option value="adult">Adult</option>
            <option value="senior">Senior</option>
          </select>
        </div>
      </div>

      {/* Grid Container */}
      {loading ? (
        <Loader size="large" />
      ) : animals.length === 0 ? (
        <div className="text-center py-16 bg-white border border-dark-100 rounded-xl space-y-3">
          <span className="text-4xl">🐾</span>
          <h3 className="text-lg font-bold text-dark-900">No animals matching your filter</h3>
          <p className="text-sm text-dark-500">Check back later or try adjusting filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {animals.map((animal) => (
            <div key={animal._id} className="bg-white rounded-2xl border border-dark-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition duration-200">
              <div className="relative aspect-video w-full overflow-hidden bg-dark-100">
                <img
                  src={animal.images[0]?.url || 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800'}
                  alt={animal.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <StatusBadge status={animal.status} />
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-dark-900">{animal.name}</h3>
                    <span className="text-xs font-semibold text-dark-400 capitalize bg-dark-100 px-2 py-0.5 rounded-md">
                      {animal.species}
                    </span>
                  </div>
                  <div className="flex gap-2 text-xs font-semibold text-dark-500">
                    <span>{animal.breed}</span>
                    <span>•</span>
                    <span className="capitalize">{animal.gender}</span>
                    <span>•</span>
                    <span className="capitalize">{animal.ageGroup}</span>
                  </div>
                  <p className="text-dark-600 text-sm line-clamp-3 leading-relaxed">
                    {animal.description}
                  </p>
                </div>

                <button
                  onClick={() => handleOpenAdoptionModal(animal)}
                  className="flex items-center justify-center gap-1.5 w-full py-2.5 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl transition hover:shadow-md"
                >
                  <Heart className="w-4 h-4 fill-white" />
                  <span>Adopt Me</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Adoption Form Modal */}
      <Modal
        isOpen={!!selectedAnimal}
        onClose={() => setSelectedAnimal(null)}
        title={`Adopt ${selectedAnimal?.name || 'Animal'}`}
      >
        <form onSubmit={handleAdoptionSubmit} className="space-y-4">
          <div className="bg-primary-50 p-4 rounded-xl border border-primary-100 flex gap-3 text-primary-900 text-sm">
            <CheckCircle2 className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
            <p>
              Please complete this brief questionnaire to help us verify that your home matches {selectedAnimal?.name}'s needs.
            </p>
          </div>

          {/* Living Arrangement */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Living Arrangement</label>
            <select
              name="livingArrangement"
              value={questionnaire.livingArrangement}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm bg-white"
            >
              <option value="own-apartment">Own Apartment</option>
              <option value="rent-apartment">Rented Apartment</option>
              <option value="own-house">Own House with Yard</option>
              <option value="rent-house">Rented House</option>
            </select>
          </div>

          {/* Landlord Permission */}
          {questionnaire.livingArrangement.startsWith('rent') && (
            <div className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                name="landlordPermission"
                id="landlordPermission"
                checked={questionnaire.landlordPermission}
                onChange={handleInputChange}
                className="w-4 h-4 text-primary-600 focus:ring-primary-500 border-dark-300 rounded"
              />
              <label htmlFor="landlordPermission" className="text-xs font-bold text-dark-700">
                I have explicit landlord permission to keep pets.
              </label>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            {/* Household Members */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Household Members</label>
              <input
                type="number"
                name="householdMembers"
                value={questionnaire.householdMembers}
                onChange={handleInputChange}
                min={1}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
                required
              />
            </div>

            {/* Working Hours */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-dark-700">Hours Animal Alone / Day</label>
              <input
                type="number"
                name="workingHoursPerDay"
                value={questionnaire.workingHoursPerDay}
                onChange={handleInputChange}
                min={0}
                max={24}
                className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
                required
              />
            </div>
          </div>

          {/* Experience */}
          <div className="space-y-1">
            <label className="text-xs font-bold text-dark-700">Describe Pet Ownership Experience</label>
            <textarea
              name="petExperience"
              value={questionnaire.petExperience}
              onChange={handleInputChange}
              placeholder="Tell us about your history with pets, if any..."
              rows={3}
              className="w-full px-3 py-2 border border-dark-300 rounded-lg text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submittingApp}
            className="flex items-center justify-center gap-2 w-full py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-lg transition active:scale-95 disabled:opacity-75"
          >
            {submittingApp ? (
              <>
                <Loader size="small" />
                Submitting Application...
              </>
            ) : (
              'Submit Adoption Application'
            )}
          </button>
        </form>
      </Modal>
    </div>
  );
};

export default BrowseAnimals;
