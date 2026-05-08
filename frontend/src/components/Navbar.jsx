import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center">
              <span className="text-2xl font-bold text-primary-600 tracking-tight">ExpertBook</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            <Link to="/" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md font-medium transition-colors">
              Experts
            </Link>
            <Link to="/my-bookings" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md font-medium transition-colors">
              My Bookings
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
