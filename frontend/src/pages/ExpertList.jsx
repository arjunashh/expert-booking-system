import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';

export default function ExpertList() {
  const [experts, setExperts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filters and pagination state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const categories = ['', 'Medical', 'Career Coaching', 'Mental Health', 'Legal'];

  useEffect(() => {
    fetchExperts();
  }, [page, category, search]);

  const fetchExperts = async () => {
    try {
      setLoading(true);
      const res = await api.get('/experts', {
        params: { search, category, page, limit: 10 }
      });
      setExperts(res.data.experts);
      setTotalPages(res.data.totalPages);
      setError(null);
    } catch (err) {
      setError('Failed to load experts.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleCategory = (e) => {
    setCategory(e.target.value);
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Find an Expert</h1>
          <p className="mt-1 text-gray-500">Book a real-time session with top professionals.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by name..."
            value={search}
            onChange={handleSearch}
            className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm"
          />
          <select
            value={category}
            onChange={handleCategory}
            className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all shadow-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.filter(Boolean).map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(n => (
            <div key={n} className="glass-card h-48 animate-pulse bg-gray-100/50"></div>
          ))}
        </div>
      ) : experts.length === 0 ? (
        <div className="text-center py-12 glass-card">
          <h3 className="text-lg font-medium text-gray-900">No experts found</h3>
          <p className="mt-1 text-gray-500">Try adjusting your filters or search term.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {experts.map(expert => (
            <Link key={expert._id} to={`/experts/${expert._id}`} className="block hover-lift">
              <div className="glass-card p-6 h-full flex flex-col cursor-pointer">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{expert.name}</h2>
                    <p className="text-primary-600 font-medium text-sm mt-1">{expert.category}</p>
                  </div>
                  <div className="bg-yellow-50 text-yellow-700 px-2 py-1 rounded-lg text-sm font-semibold flex items-center">
                    ★ {expert.rating}
                  </div>
                </div>
                <div className="mt-4 flex-grow">
                  <p className="text-gray-600 text-sm">{expert.experience} of experience</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gray-100">
                  <span className="text-primary-600 font-medium text-sm flex items-center group-hover:text-primary-700">
                    View Availability 
                    <span className="ml-1 transition-transform group-hover:translate-x-1">→</span>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-10 flex justify-center space-x-2">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="btn-secondary disabled:opacity-50"
          >
            Previous
          </button>
          <span className="flex items-center px-4 text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(p => p + 1)}
            className="btn-secondary disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
