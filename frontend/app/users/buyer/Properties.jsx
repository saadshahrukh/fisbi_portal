"use client";

import SavedProperties from "@/app/buyer/properties/components/SavedProperties";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";

const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <SavedProperties />
      </div>
    </div>
  );
};

export default Home;
