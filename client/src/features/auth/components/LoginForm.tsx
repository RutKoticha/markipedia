import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import OAuthButtons from "./OauthButtons";
import { useLogin } from "../hooks/useAuthQueries";

function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();
  const loginMutation = useLogin();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await loginMutation.mutateAsync({ email, password });
      navigate("/dashboard");
    } catch (error) {
      console.error("Login error:", error);
    }
  };
  return (
    <div className="w-full max-w-md mx-auto p-4">
      <div className="text-center mb-8">
        <Link to="/" className="text-3xl font-bold text-gray-900">
          Markipedia
        </Link>
      </div>
      <div className="bg-white p-8 rounded-lg border border-gray-200 shadow-sm">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">
          Welcome Back
        </h2>
        <p className="text-center text-gray-500 mb-6">Log in to your account</p>

        {/* <!-- OAuth Buttons --> */}
        <OAuthButtons />

        {/* <!-- Separator --> */}
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="mx-4 text-gray-400 text-sm">OR</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        {/* <!-- Email/Password Form --> */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {loginMutation.error && (
            <div className="text-red-600 text-sm text-center">
              Login failed. Please check your credentials.
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <div className="mt-1">
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-medium text-gray-700"
            >
              Password
            </label>
            <div className="mt-1">
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-gray-800 text-white font-semibold py-3 px-4 rounded-lg hover:bg-gray-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loginMutation.isPending ? "Logging in..." : "Log In"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?
          <Link
            to="/register"
            className="font-semibold text-blue-600 hover:underline"
          >
            {" "}
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default LoginForm;
