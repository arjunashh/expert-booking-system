const mongoose = require('mongoose');

const expertSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: String, required: true },
  experience: { type: String, required: true }, // e.g. "5 years"
  rating: { type: Number, default: 0 },
  availableSlots: [
    {
      date: { type: String, required: true }, // YYYY-MM-DD
      times: [{ type: String }] // e.g. ["10:00 AM", "11:00 AM"]
    }
  ]
});

module.exports = mongoose.model('Expert', expertSchema);
