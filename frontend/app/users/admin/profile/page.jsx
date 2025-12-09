"use client";

import { Suspense } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import Sidebar from "@/app/components/Sidebar";
import GlobalBar from "@/app/shared/components/GlobalBar";
import checkRole from "@/app/lib/utils/checkRole";
import dynamic from "next/dynamic";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext";

const allowedRoles = ["admin"];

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
            <div className="flex flex-row bg-titan-white min-h-screen">
                <Sidebar />
                <div className="flex flex-col w-full p-5 gap-5">
                    <GlobalBar />
                    <Suspense fallback={<ProfileFallback />}>
                        <ClientSideComponent />
                    </Suspense>
                </div>
            </div>
        </NotificationProvider>
    );
};

export default checkRole(Home, allowedRoles);
