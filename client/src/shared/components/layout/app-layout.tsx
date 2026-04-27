import { Outlet } from "react-router-dom";
import Footer from "./footer";
import Header from "./header";

function AppLayout() {
  return (
    <div className="container mx-auto px-4 min-h-screen">
      <Header />
      <Outlet />
      <Footer />
    </div>
  );
}

export default AppLayout;
