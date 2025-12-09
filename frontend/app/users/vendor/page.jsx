"use client";

import { VendorsData } from "@/app/users/vendor/components/AllVendors";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext";
import Footer from "@/app/shared/components/Footer";

const allowedRoles = ["concierge", "admin"];

const Home = () => {
  return (
    <NotificationProvider>
      <div className="flex flex-row bg-titan-white">
        <Sidebar />
        <div className="flex flex-col w-full p-5 gap-5">
          <Globalbar />
          <VendorsData />
          <Footer />
        </div>
      </div>
    </NotificationProvider>
  );
};
export default checkRole(Home, allowedRoles);
