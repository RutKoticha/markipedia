import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../../features/auth/hooks/useAuth";
import { UserAvatar } from "../user-avatar";

function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  const isActiveRoute = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="flex justify-between items-center py-6">
      <Link to="/">
        <p className="text-3xl font-bold text-gray-900">Markipedia</p>
      </Link>

      {user && (
        <div className="flex items-center gap-6">
          {/* Navigation Links */}
          <nav className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActiveRoute("/dashboard")
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Dashboard
            </Link>
            <Link
              to="/articles/new"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActiveRoute("/articles/new")
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Write Article
            </Link>
            <Link
              to="/profile"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActiveRoute("/profile")
                  ? "bg-gray-100 text-gray-900"
                  : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              }`}
            >
              Profile
            </Link>
            {user.role === "admin" && (
              <Link
                to="/admin"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  location.pathname.startsWith("/admin")
                    ? "bg-gray-100 text-gray-900"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                }`}
              >
                Admin
              </Link>
            )}
          </nav>

          {/* User Info */}
          <div className="flex items-center gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center justify-center"
            >
              <UserAvatar
                src={user.avatar}
                displayName={user.displayName}
                className="h-10 w-10"
              />
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-300"
            >
              Logout
            </button>
          </div>
        </div>
      )}

      {!user && (
        <div className="flex items-center gap-4">
          <Link
            to="/login"
            className="text-gray-600 hover:text-gray-900 font-medium"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="bg-gray-800 text-white font-semibold py-2 px-4 rounded-lg hover:bg-gray-700 transition duration-300"
          >
            Sign Up
          </Link>
        </div>
      )}
    </header>
  );
}

export default Header;
