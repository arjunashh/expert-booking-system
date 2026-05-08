import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useNavigate } from 'react-router-dom';

export default function MyBookings() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(localStorage.getItem('userEmail') || '');
  const [isEmailSubmitted, setIsEmailSubmitted] = useState(!!localStorage.getItem('userEmail'));
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEmailSubmitted && email) {
      fetchBookings();
    }
  }, [isEmailSubmitted]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/bookings?email=${email}`);
      setBookings(res.data);
      localStorage.setItem('userEmail', email);
      setError(null);
    } catch (err) {
      setError('Failed to load your bookings.');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setIsEmailSubmitted(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('userEmail');
    setEmail('');
    setIsEmailSubmitted(false);
    setBookings([]);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-700';
      case 'Pending': return 'bg-yellow-100 text-yellow-700';
      case 'Completed': return 'bg-blue-100 text-blue-700';
      case 'Cancelled': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (!isEmailSubmitted) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="glass-card p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">View My Bookings</h1>
          <p className="text-gray-600 mb-8 text-sm">
            Enter the email address you used to book your sessions to see your schedule.
          </p>
          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <input
              required
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
            />
            <button type="submit" className="w-full btn-primary py-3">
              Show My Bookings
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">My Bookings</h1>
          <p className="mt-1 text-gray-500">Managing sessions for <span className="font-semibold text-gray-700">{email}</span></p>
        </div>
        <div className="flex gap-3">
          <button onClick={fetchBookings} className="btn-secondary flex items-center">
            <svg className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            Refresh
          </button>
          <button onClick={handleLogout} className="text-sm text-red-600 hover:text-red-700 font-medium px-4">
            Sign Out
          </button>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">{error}</div>}

      {loading && bookings.length === 0 ? (
        <div className="space-y-4">
          {[1, 2, 3].map(n => (
            <div key={n} className="glass-card h-32 animate-pulse bg-gray-100/50"></div>
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 glass-card">
          <div className="w-16 h-16 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900">No bookings found</h3>
          <p className="mt-1 text-gray-500 mb-6">You haven't scheduled any sessions yet.</p>
          <button onClick={() => navigate('/')} className="btn-primary">Browse Experts</button>
        </div>
      ) : (
        <div className="grid gap-6">
          {bookings.map(booking => (
            <div key={booking._id} className="glass-card p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 hover-lift">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-primary-50 text-primary-600 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-lg">
                  {booking.expertId?.name?.[0] || 'E'}
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{booking.expertId?.name || 'Unknown Expert'}</h2>
                  <p className="text-primary-600 font-medium text-sm">{booking.expertId?.category || 'Expert'}</p>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-gray-600">
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                      {booking.date}
                    </span>
                    <span className="flex items-center">
                      <svg className="w-4 h-4 mr-1.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                      {booking.timeSlot}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between md:justify-end gap-4 border-t md:border-t-0 pt-4 md:pt-0">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${getStatusColor(booking.status)}`}>
                  {booking.status}
                </span>
                <button 
                  onClick={() => navigate(`/experts/${booking.expertId?._id}`)}
                  className="text-primary-600 hover:text-primary-700 text-sm font-semibold"
                >
                  View Expert
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
