// Simple in-memory mock database to ensure the app works with zero setup
const bcrypt = require('bcryptjs');

class InMemoryDB {
  constructor() {
    this.users = [];
    this.rescueRequests = [];
    this.animals = [];
    this.adoptionRequests = [];
    this.tokenSessions = [];

    // Seed default records for immediate testing
    this.seed();
  }

  async seed() {
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash('password123', salt);

    // Create default Adopter User
    this.users.push({
      _id: '657dfa000000000000000001',
      name: 'John Adopter',
      email: 'user@straycare.com',
      password: hashedPassword,
      phone: '9876543210',
      role: 'user',
      address: { street: '123 Adopter Lane', city: 'Mumbai', state: 'Maharashtra', zipCode: '400001', country: 'India' },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default NGO Admin User
    this.users.push({
      _id: '657dfa000000000000000002',
      name: 'Nisha Admin',
      email: 'admin@straycare.com',
      password: hashedPassword,
      phone: '8765432109',
      role: 'admin',
      address: { street: '456 NGO Center', city: 'Mumbai', state: 'Maharashtra', zipCode: '400002', country: 'India' },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default NGO Rescue Agent User
    this.users.push({
      _id: '657dfa000000000000000003',
      name: 'Rahul Agent',
      email: 'agent@straycare.com',
      password: hashedPassword,
      phone: '7654321098',
      role: 'agent',
      address: { street: '789 Shelter Base', city: 'Mumbai', state: 'Maharashtra', zipCode: '400003', country: 'India' },
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Create default Rescue Request
    const rr1 = {
      _id: '657dfb000000000000000001',
      reporter: '657dfa000000000000000001',
      description: 'Street dog injured on the side of the highway. Has a deep cut on left front leg.',
      severity: 'critical',
      images: [{ url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800', publicId: 'mock_dog_1' }],
      location: { type: 'Point', coordinates: [72.8777, 19.0760], address: 'Eastern Express Highway, Kurla, Mumbai' },
      status: 'reported',
      assignedAgent: null,
      progressNotes: [],
      createdAt: new Date(Date.now() - 3600000 * 24), // 1 day ago
      updatedAt: new Date(Date.now() - 3600000 * 24)
    };
    this.rescueRequests.push(rr1);

    const rr2 = {
      _id: '657dfb000000000000000002',
      reporter: '657dfa000000000000000001',
      description: 'Stray cat trapped inside a storm drain. Mewing continuously.',
      severity: 'medium',
      images: [{ url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=800', publicId: 'mock_cat_1' }],
      location: { type: 'Point', coordinates: [72.8826, 19.0728], address: 'Lal Bahadur Shastri Rd, Ghatkopar, Mumbai' },
      status: 'assigned',
      assignedAgent: '657dfa000000000000000003',
      progressNotes: [{ note: 'Assigned agent Rahul to the site.', updatedBy: '657dfa000000000000000002', createdAt: new Date() }],
      createdAt: new Date(Date.now() - 3600000 * 12), // 12 hours ago
      updatedAt: new Date()
    };
    this.rescueRequests.push(rr2);

    // Create default Adoptable Animal
    const animal1 = {
      _id: '657dfc000000000000000001',
      name: 'Sheru',
      species: 'dog',
      breed: 'Indie Mixed',
      ageGroup: 'young',
      gender: 'male',
      medicalStatus: { vaccination: 'fully', sterilization: true, specialNeeds: 'Slight limp, otherwise fully recovered.' },
      description: 'Super friendly Indie dog rescued from a highway accident. Loves to play catch and gets along great with children.',
      images: [{ url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=800', publicId: 'mock_dog_1' }],
      status: 'ready-for-adoption',
      rescueRequestRef: '657dfb000000000000000001',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.animals.push(animal1);

    const animal2 = {
      _id: '657dfc000000000000000002',
      name: 'Mimi',
      species: 'cat',
      breed: 'Calico Cat',
      ageGroup: 'puppy/kitten',
      gender: 'female',
      medicalStatus: { vaccination: 'partial', sterilization: false, specialNeeds: '' },
      description: 'A charming kitten found in a storm drain. Fully healthy now, looking for a loving indoor-only family.',
      images: [{ url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=800', publicId: 'mock_cat_1' }],
      status: 'ready-for-adoption',
      rescueRequestRef: '657dfb000000000000000002',
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.animals.push(animal2);
  }
}

module.exports = new InMemoryDB();
