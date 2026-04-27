import { authApi } from "../api/auth.api";

async function HitGoogle() {
  const url = authApi.getGoogleAuthUrl();
  window.location.href = url;
}

async function HitGithub() {
  const url = authApi.getGithubAuthUrl();
  window.location.href = url;
}

function OAuthButtons() {
  return (
    <div className="flex items-center justify-center space-x-4 mb-6">
      <button
        onClick={HitGoogle}
        className="flex-1 flex items-center justify-center py-3 px-4 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition duration-300 cursor-pointer"
      >
        <img
          src="/images/logos/google.svg"
          className="w-6 h-6 mr-2 filter"
          alt="Google icon"
        />
        <span className="font-semibold text-gray-700">Google</span>
      </button>
      <span className="text-gray-400 font-light">|</span>
      <button
        onClick={HitGithub}
        className="flex-1 flex items-center justify-center py-3 px-4 bg-gray-800 border border-gray-800 rounded-lg hover:bg-gray-700 transition duration-300 cursor-pointer"
      >
        <img
          src="/images/logos/github.svg"
          className="w-6 h-6 mr-2 filter invert"
          alt="GitHub icon"
        />
        <span className="font-semibold text-white">GitHub</span>
      </button>
    </div>
  );
}

export default OAuthButtons;
