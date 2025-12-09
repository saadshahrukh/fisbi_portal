"use client";
import { Suspense } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";

import dynamic from "next/dynamic";

const allowedRoles = [
  "concierge",
  "admin",
  "buyer",
  "seller",
  "vendor",
  "broker",
  "agent",
];

const ClientSideComponent = dynamic(() => import("@/app/deals-milestone/ClientSideComponent"), {
  ssr: false,
});

const ProfileFallback = () => (
  <div className="flex justify-center items-center h-full">
    <LoadingBar />
  </div>
);
const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white  ">
      <Sidebar />
      <div className="flex flex-col min-w-[82%] w-full p-5 gap-5">
        <Globalbar />
        <Suspense fallback={<ProfileFallback />}>
          <ClientSideComponent />
        </Suspense>
      </div>
    </div>
  );
};

export default checkRole(Home, allowedRoles);