"use client";

import { ConciergesData } from "./components/AllConcierges";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext"; 
import Footer from "@/app/shared/components/Footer";
import AuthGuard from "@/app/lib/config/AuthGuard";

const allowedRoles = ["concierge", "admin"];

const Home = () => {
  return (
    <AuthGuard>
    <NotificationProvider>
      <div className="flex flex-row bg-titan-white">
        <Sidebar />
        <div className="flex flex-col w-full p-5 gap-5">
          <Globalbar />
          <ConciergesData />
          <Footer />
        </div>
      </div>
    </NotificationProvider>
    </AuthGuard>
  );
};
export default checkRole(Home, allowedRoles);
