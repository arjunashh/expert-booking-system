const Booking = require('../models/Booking');
const Expert = require('../models/Expert');
const { validationResult } = require('express-validator');

// Create a booking
exports.createBooking = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const { expertId, userEmail, userName, userPhone, date, timeSlot, notes } = req.body;

  try {
    // 1. Verify expert exists
    const expert = await Expert.findById(expertId);
    if (!expert) return res.status(404).json({ error: 'Expert not found' });

    // 2. Verify the slot exists in expert's schedule
    const dateSchedule = expert.availableSlots.find(slot => slot.date === date);
    if (!dateSchedule || !dateSchedule.times.includes(timeSlot)) {
      return res.status(400).json({ error: 'Time slot is not available for this expert.' });
    }

    // 3. Attempt to save the booking
    // This relies on the unique compound index { expertId, date, timeSlot } to prevent double bookings.
    const newBooking = new Booking({
      expertId,
      userEmail,
      userName,
      userPhone,
      date,
      timeSlot,
      notes,
      status: 'Confirmed'
    });

    await newBooking.save();

    // 4. Emit socket.io event for real-time updates
    const io = req.app.get('io');
    if (io) {
      io.emit('slot_booked', { expertId, date, timeSlot });
    }

    res.status(201).json({ message: 'Booking successful', booking: newBooking });
  } catch (error) {
    // Handle MongoDB unique constraint error (E11000)
    if (error.code === 11000) {
      return res.status(409).json({ error: 'Sorry, this time slot has just been booked by someone else.' });
    }
    console.error('Booking Error:', error);
    res.status(500).json({ error: 'Server error during booking' });
  }
};

exports.getBookingsByEmail = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Email query parameter is required' });
    }

    const bookings = await Booking.find({ userEmail: email }).populate('expertId', 'name category').sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Completed'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    res.json(booking);
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
};
