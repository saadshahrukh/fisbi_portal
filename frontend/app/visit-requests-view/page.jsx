"use client";

import { Suspense } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import Sidebar from "@/app/components/Sidebar";
import Globalbar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import dynamic from "next/dynamic";

const allowedRoles = ["admin", "concierge"];

// Dynamically import the component that uses `useSearchParams`, disable SSR
const ClientSideComponent = dynamic(() => import("./ClientSideComponent"), {
  ssr: false, // Disable server-side rendering for this component
});

const ProfileFallback = () => (
  <div className="flex justify-center items-center h-full">
    <LoadingBar />
  </div>
);

const Home = () => {
  return (
    <div className="flex flex-row bg-titan-white min-h-screen">
      <Sidebar />
      <div className="flex flex-col w-full p-5 gap-5">
        <Globalbar />
        <Suspense fallback={<ProfileFallback />}>
          <ClientSideComponent />
        </Suspense>
      </div>
    </div>
  );
};

// Apply the checkRole wrapper for role-based access control
export default checkRole(Home, allowedRoles);
