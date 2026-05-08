import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api, socket } from '../services/api';

export default function ExpertDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expert, setExpert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking Form State
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [formData, setFormData] = useState({
    userName: '',
    userEmail: '',
    userPhone: '',
    notes: ''
  });
  
  // Real-time booked slots tracking: { "YYYY-MM-DD": ["10:00 AM", ...] }
  const [bookedSlots, setBookedSlots] = useState({});
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchExpert();

    // Listen for real-time slot bookings
    socket.on('slot_booked', handleSlotBooked);

    return () => {
      socket.off('slot_booked', handleSlotBooked);
    };
  }, [id]);

  const fetchExpert = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/experts/${id}`);
      setExpert(res.data);
      if (res.data.availableSlots && res.data.availableSlots.length > 0) {
        setSelectedDate(res.data.availableSlots[0].date);
      }
    } catch (err) {
      setError('Failed to load expert details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSlotBooked = (data) => {
    // data: { expertId, date, timeSlot }
    if (data.expertId === id) {
      setBookedSlots(prev => {
        const dateSlots = prev[data.date] || [];
        return {
          ...prev,
          [data.date]: [...dateSlots, data.timeSlot]
        };
      });
      // If the currently selected slot was just booked by someone else
      if (selectedDate === data.date && selectedTime === data.timeSlot) {
        setSelectedTime('');
        setBookingError('The selected time slot was just booked by another user.');
      }
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBookingError('');
    setBookingLoading(true);

    if (!selectedDate || !selectedTime) {
      setBookingError('Please select a date and time slot.');
      setBookingLoading(false);
      return;
    }

    try {
      await api.post('/bookings', {
        expertId: id,
        date: selectedDate,
        timeSlot: selectedTime,
        ...formData
      });
      localStorage.setItem('userEmail', formData.userEmail);
      setBookingSuccess(true);
    } catch (err) {
      setBookingError(err.response?.data?.error || err.response?.data?.errors?.[0]?.msg || 'Failed to book session.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;
  if (error || !expert) return <div className="text-center py-20 text-red-600">{error}</div>;

  const currentAvailableSlots = expert.availableSlots.find(s => s.date === selectedDate)?.times || [];
  const currentDateBookedSlots = bookedSlots[selectedDate] || [];

  if (bookingSuccess) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="glass-card p-10">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Booking Confirmed!</h2>
          <p className="text-gray-600 mb-8">
            Your session with {expert.name} on {selectedDate} at {selectedTime} has been successfully booked.
          </p>
          <div className="flex justify-center space-x-4">
            <button onClick={() => navigate('/my-bookings')} className="btn-primary">View My Bookings</button>
            <button onClick={() => navigate('/')} className="btn-secondary">Browse Experts</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <button onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-900 mb-6 flex items-center font-medium">
        ← Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Expert Info */}
        <div className="lg:col-span-1">
          <div className="glass-card p-6 sticky top-24">
            <h1 className="text-2xl font-bold text-gray-900">{expert.name}</h1>
            <p className="text-primary-600 font-medium mt-1">{expert.category}</p>
            <div className="mt-4 space-y-3 text-sm text-gray-600">
              <div className="flex items-center">
                <span className="font-semibold text-gray-900 w-24">Experience:</span> {expert.experience}
              </div>
              <div className="flex items-center">
                <span className="font-semibold text-gray-900 w-24">Rating:</span> {expert.rating} / 5.0
              </div>
            </div>
          </div>
        </div>

        {/* Booking Form & Slots */}
        <div className="lg:col-span-2">
          <div className="glass-card p-6 md:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Schedule a Session</h2>
            
            {/* Date Selection */}
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Select Date</label>
              <div className="flex flex-wrap gap-3">
                {expert.availableSlots.map(slot => (
                  <button
                    key={slot.date}
                    onClick={() => {
                      setSelectedDate(slot.date);
                      setSelectedTime('');
                    }}
                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition-all ${
                      selectedDate === slot.date 
                        ? 'bg-primary-600 border-primary-600 text-white shadow-md' 
                        : 'bg-white border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-primary-50'
                    }`}
                  >
                    {slot.date}
                  </button>
                ))}
              </div>
            </div>

            {/* Time Selection */}
            {selectedDate && (
              <div className="mb-8">
                <label className="block text-sm font-semibold text-gray-700 mb-3">Select Time</label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {currentAvailableSlots.map(time => {
                    const isBooked = currentDateBookedSlots.includes(time);
                    return (
                      <button
                        key={time}
                        disabled={isBooked}
                        onClick={() => setSelectedTime(time)}
                        className={`px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                          isBooked 
                            ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed line-through'
                            : selectedTime === time
                              ? 'bg-primary-600 border-primary-600 text-white shadow-md'
                              : 'bg-white border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-primary-50'
                        }`}
                      >
                        {time}
                      </button>
                    );
                  })}
                  {currentAvailableSlots.length === 0 && (
                    <p className="text-gray-500 text-sm col-span-full">No slots available for this date.</p>
                  )}
                </div>
              </div>
            )}

            {/* Booking Form */}
            <form onSubmit={handleSubmit} className="space-y-5 border-t border-gray-100 pt-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Your Details</h3>
              
              {bookingError && <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm">{bookingError}</div>}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input required type="text" name="userName" value={formData.userName} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                  <input required type="email" name="userEmail" value={formData.userEmail} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm" />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                <input required type="tel" name="userPhone" value={formData.userPhone} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes for the Expert (Optional)</label>
                <textarea name="notes" rows="3" value={formData.notes} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm resize-none"></textarea>
              </div>

              <button 
                type="submit" 
                disabled={bookingLoading || !selectedDate || !selectedTime} 
                className="w-full btn-primary py-3 text-lg mt-4"
              >
                {bookingLoading ? 'Confirming...' : 'Confirm Booking'}
              </button>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}
