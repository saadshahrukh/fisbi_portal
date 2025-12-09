"use client";

import { PropertyData } from "@/app/property-listings-view/components/PropertyListings";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";

const allowedRoles = ["concierge", "admin"];

const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <PropertyData />
      </div>
    </div>
  );
};
export default checkRole(Home, allowedRoles);
