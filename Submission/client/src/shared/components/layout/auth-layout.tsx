import { Outlet } from "react-router-dom";

function AuthLayout() {
  return (
    <div className="container mx-auto px-4">
      <main className="flex-grow flex items-center justify-center bg-gray-100 min-h-screen">
        <Outlet />
      </main>
    </div>
  );
}

export default AuthLayout;
