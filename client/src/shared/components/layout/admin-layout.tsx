import { Outlet } from "react-router-dom";
import Sidebar from "../../../features/admin/components/sidebar";

function AdminLayout() {
  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <Outlet />
    </div>
  );
}

export default AdminLayout;
