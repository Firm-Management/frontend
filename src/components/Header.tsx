import { Link, useNavigate } from "react-router-dom";
import { logout } from "../redux/slices/UserSlice";
import { useDispatch } from "react-redux";
import { useState } from "react";

const Header = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  const navLinks = [
    { to: "/", label: "Dashboard" },
    { to: "/all-transactions", label: "Transactions" },
    { to: "/all-firms", label: "Firms" },
    // { to: "/reports", label: "Reports" },
    // { to: "/profile", label: "Profile" },
  ];

  const renderNavLinks = (extraClass = "") =>
    navLinks.map(({ to, label }) => (
      <Link
        key={to}
        to={to}
        className={`block ${extraClass} hover:text-gray-200 transition-colors duration-200`}
      >
        {label}
      </Link>
    ));

  return (
    <header className="bg-teal-600 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between p-4">
        {/* Logo or App Name */}
        <div className="text-xl font-semibold">
          <Link to="/">My Dashboard</Link>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex space-x-6">
          {renderNavLinks()}
          <button
            onClick={handleLogout}
            className="hover:text-gray-200 transition-colors duration-200"
          >
            Logout
          </button>
        </nav>

        {/* Mobile Menu Toggle Button */}
        <div className="md:hidden">
          <button
            className="text-white hover:text-gray-200 focus:outline-none"
            onClick={toggleMobileMenu}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16m-7 6h7"
              />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-teal-700 text-white space-y-2 p-4">
          {renderNavLinks("block")}
          <button
            onClick={handleLogout}
            className="block hover:text-gray-200 transition-colors duration-200"
          >
            Logout
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
