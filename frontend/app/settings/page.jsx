"use client";

import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import Setting from "@/app/settings/components/Setting";

const allowedRoles = [
  "concierge",
  "admin",
  "buyer",
  "seller",
  "vendor",
  "agent",
];

const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <Setting />
      </div>
    </div>
  );
};
export default checkRole(Home, allowedRoles);
