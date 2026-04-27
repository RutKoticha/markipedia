import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import OAuthButtons from "./OauthButtons";
import { useRegister } from "../hooks/useAuthQueries";

interface FieldError {
  field: string;
  message: string;
}

interface ValidationError {
  code: string;
  details: {
    fieldErrors: FieldError[];
    isOperational: boolean;
  };
}

function RegisterForm() {
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const registerMutation = useRegister();

  // Extract field errors from API response
  const extractFieldErrors = (error: any): Record<string, string> => {
    if (error?.response?.data?.error?.details?.fieldErrors) {
      const errors: Record<string, string> = {};
      error.response.data.error.details.fieldErrors.forEach(
        (fieldError: FieldError) => {
          errors[fieldError.field] = fieldError.message;
        }
      );
      return errors;
    }
    return {};
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Clear previous errors
    setFieldErrors({});

    try {
      await registerMutation.mutateAsync({ displayName, email, password });
      navigate("/dashboard");
    } catch (error) {
      console.error("Registration error:", error);
      const errors = extractFieldErrors(error);
      setFieldErrors(errors);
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
          Create an Account
        </h2>
        <p className="text-center text-gray-500 mb-6">
          Join our community of writers and readers.
        </p>

        {/* <!-- OAuth Buttons --> */}
        <OAuthButtons />

        {/* <!-- Separator --> */}
        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-gray-300"></div>
          <span className="mx-4 text-gray-400 text-sm">OR</span>
          <div className="flex-grow border-t border-gray-300"></div>
        </div>

        {/* <!-- Registration Form --> */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {registerMutation.error && Object.keys(fieldErrors).length === 0 && (
            <div className="text-red-600 text-sm text-center">
              Registration failed. Please try again.
            </div>
          )}

          <div>
            <label
              htmlFor="displayName"
              className="block text-sm font-medium text-gray-700"
            >
              Display Name
            </label>
            <div className="mt-1">
              <input
                id="displayName"
                name="displayName"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className={`w-full p-3 bg-gray-50 border rounded-lg focus:ring-2 focus:outline-none ${
                  fieldErrors.displayName
                    ? "border-red-300 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {fieldErrors.displayName && (
                <p className="mt-1 text-sm text-red-600">
                  {fieldErrors.displayName}
                </p>
              )}
            </div>
          </div>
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
                className={`w-full p-3 bg-gray-50 border rounded-lg focus:ring-2 focus:outline-none ${
                  fieldErrors.email
                    ? "border-red-300 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {fieldErrors.email && (
                <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
              )}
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
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full p-3 bg-gray-50 border rounded-lg focus:ring-2 focus:outline-none ${
                  fieldErrors.password
                    ? "border-red-300 focus:ring-red-500"
                    : "border-gray-300 focus:ring-blue-500"
                }`}
              />
              {fieldErrors.password && (
                <p className="mt-1 text-sm text-red-600">
                  {fieldErrors.password}
                </p>
              )}
            </div>
          </div>
          <div>
            <button
              type="submit"
              disabled={registerMutation.isPending}
              className="w-full bg-gray-800 text-white font-semibold py-3 px-4 rounded-lg hover:bg-gray-700 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {registerMutation.isPending
                ? "Creating Account..."
                : "Create Account"}
            </button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-semibold text-blue-600 hover:underline"
          >
            Log in here
          </Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterForm;
