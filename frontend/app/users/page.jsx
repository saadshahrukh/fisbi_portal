"use client";

import { UsersData } from "./components/AllUsers";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext";

const allowedRoles = ["concierge", "admin"];

const Home = () => {
  return (
    <NotificationProvider>
      <div className="flex flex-row bg-titan-white">
        <Sidebar />
        <div className="flex flex-col w-full p-5 gap-5">
          <Globalbar />
          <UsersData />
        </div>
      </div>
    </NotificationProvider>
  );
};

export default checkRole(Home, allowedRoles);
