import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const encodedData = params.get("data");

    if (encodedData) {
      try {
        const userData = JSON.parse(decodeURIComponent(encodedData));
        console.log(userData);

        queryClient.setQueryData(['auth', 'me'], userData.user);

        setLoading(false);
        navigate("/dashboard");
      } catch (error) {
        console.error("Failed to parse user data", error);
        navigate("/login");
      }
    } else {
      navigate("/login");
    }
  }, [location, navigate, queryClient]);

  return (
    <div className="bg-gray-100 text-gray-800 flex flex-col items-center justify-center min-h-screen">
      <div className="text-center max-w-md p-6 bg-white rounded-lg shadow-md">
        {loading ? (
          <>
            <h1 className="text-4xl font-bold mb-4 text-blue-600">
              Authenticating...
            </h1>
            <p className="text-gray-600">Please wait while we log you in.</p>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-bold mb-4 text-green-600">Success!</h1>
            <p className="text-gray-600">
              You have been logged in successfully. Redirecting...
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthCallback;
