"use client";

import { Suspense } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext"; // ✅ Import it


import dynamic from "next/dynamic";

const allowedRoles = ["admin", "concierge"];

const ClientSideComponent = dynamic(() => import("./ClientSideComponent"), {
  ssr: false,
});

const ProfileFallback = () => (
  <div className="flex justify-center items-center h-full">
    <LoadingBar />
  </div>
);
const Home = () => {
  return (
    <NotificationProvider>
      <div className="flex flex-row bg-titan-white">
        <Sidebar />
        <div className="flex flex-col w-full p-5 gap-5">
          <Globalbar />
          <Suspense fallback={<ProfileFallback />}>
            <ClientSideComponent />
          </Suspense>
        </div>
      </div>
    </NotificationProvider>
  );
};

export default checkRole(Home, allowedRoles);
