import { Link, useParams } from "react-router-dom";
import { HttpErrors } from "../../constants/HttpErrors";

interface ErrorPageProps {
  code?: number;
}

function ErrorPage({ code }: ErrorPageProps) {
  const { statusCode } = useParams();

  if (!code) {
    code = statusCode ? parseInt(statusCode) : 520;
  }

  return (
    <div className="bg-gray-100 text-gray-800 flex flex-col items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-9xl font-black text-gray-300">{code}</h1>
        <p className="text-2xl font-bold tracking-tight text-gray-900 sm:text-4xl">
          {HttpErrors.find((error) => error.code === code)?.message ||
            "Unknown Error"}
        </p>
        <p className="mt-4 text-base text-gray-600 text-wrap w-[100ch]">
          {HttpErrors.find((error) => error.code === code)?.description ||
            "An unknown error occurred."}
        </p>
        <div className="mt-10">
          <Link
            to={"/"}
            className="text-base font-semibold text-blue-600 hover:text-blue-500 transition-colors"
          >
            Go back home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default ErrorPage;
