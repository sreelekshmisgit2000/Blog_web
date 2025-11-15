import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const navigate = useNavigate();

  const username = localStorage.getItem("username");
  const token = localStorage.getItem("access_token");

  const handleLogout = () => {
    localStorage.removeItem("username");
    localStorage.removeItem("access_token");
    navigate("/login");
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-700 to-blue-900 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">B</span>
          </div>
          <span className="text-2xl font-bold text-gray-900">MyBlog</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-4 text-sm font-medium text-gray-700">
          <Link to="/" className="hover:text-blue-700 transition">Home</Link>
          <Link to="/blog" className="hover:text-blue-700 transition">Blog</Link>
          <Link to="/about" className="hover:text-blue-700 transition">About</Link>
          <Link to="/contact" className="hover:text-blue-700 transition">Contact</Link>

          {token ? (
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-full font-semibold text-sm transition shadow-md"
            >
              Logout
            </button>
          ) : (
            <>
              <Link
                to="/login"
                className="bg-gradient-to-r from-blue-700 to-blue-900 text-white px-5 py-2 rounded-full hover:shadow-lg transition font-semibold text-sm"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-green-500 hover:bg-green-600 text-white px-5 py-2 rounded-full hover:shadow-lg transition font-semibold text-sm"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="md:hidden p-2"
        >
          {mobileMenu ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="md:hidden bg-white border-t">
          <div className="px-6 py-4 space-y-3 text-sm font-medium">
            <Link to="/" className="block hover:text-blue-700">Home</Link>
            <Link to="/blog" className="block hover:text-blue-700">Blog</Link>
            <Link to="/about" className="block hover:text-blue-700">About</Link>
            <Link to="/contact" className="block hover:text-blue-700">Contact</Link>

            {token ? (
              <button
                onClick={handleLogout}
                className="block bg-red-500 text-white px-6 py-2 rounded-full text-center font-semibold"
              >
                Logout
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  className="block bg-blue-700 text-white px-6 py-2 rounded-full text-center"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="block bg-green-500 text-white px-6 py-2 rounded-full text-center"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
