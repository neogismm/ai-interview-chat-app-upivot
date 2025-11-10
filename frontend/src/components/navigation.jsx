import { Link } from "react-router-dom";

export default function Navigation() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link to="/" className="text-2xl font-bold text-gray-900">
              InterviewAI
            </Link>
          </div>

          {/* Right side - Links and Button */}
          <div className="flex items-center gap-6">
            <Link
              to="/login"
              className="text-gray-700 hover:text-gray-900 font-medium transition-colors"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="px-6 py-2 rounded-lg font-semibold text-white transition-all duration-200 hover:opacity-90"
              style={{ backgroundColor: "#FF9900" }}
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
