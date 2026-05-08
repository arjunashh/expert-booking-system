const mongoose = require('mongoose');
const Expert = require('./models/Expert');

const mockExperts = [
  {
    name: "Dr. Jane Smith",
    category: "Medical",
    experience: "15 years",
    rating: 4.8,
    availableSlots: [
      {
        date: "2026-05-15",
        times: ["09:00 AM", "10:00 AM", "02:00 PM"]
      },
      {
        date: "2026-05-16",
        times: ["11:00 AM", "01:00 PM", "03:00 PM"]
      }
    ]
  },
  {
    name: "John Doe",
    category: "Career Coaching",
    experience: "10 years",
    rating: 4.9,
    availableSlots: [
      {
        date: "2026-05-15",
        times: ["08:00 AM", "12:00 PM", "04:00 PM"]
      },
      {
        date: "2026-05-18",
        times: ["09:00 AM", "10:00 AM", "11:00 AM"]
      }
    ]
  },
  {
    name: "Alice Johnson",
    category: "Mental Health",
    experience: "8 years",
    rating: 4.7,
    availableSlots: [
      {
        date: "2026-05-20",
        times: ["01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"]
      }
    ]
  },
  {
    name: "Bob Williams",
    category: "Legal",
    experience: "20 years",
    rating: 4.6,
    availableSlots: [
      {
        date: "2026-05-15",
        times: ["10:00 AM", "11:30 AM", "01:30 PM"]
      }
    ]
  }
];

const seedDatabase = async () => {
  try {
    const count = await Expert.countDocuments();
    if (count === 0) {
      console.log('Seeding mock experts...');
      await Expert.insertMany(mockExperts);
      console.log('Mock experts seeded successfully.');
    } else {
      console.log('Database already seeded.');
    }
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = seedDatabase;
