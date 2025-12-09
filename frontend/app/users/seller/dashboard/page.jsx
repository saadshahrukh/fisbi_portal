"use client";

import Dashboard from "@/app/users/seller/dashboard/Dashboard";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";

const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <Dashboard />
      </div>
    </div>
  );
};

export default Home;
