"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";

import Sidebar from "@/app/components/Sidebar";
import { AdminsData } from "@/app/users/admin/components/AllAdmins";
import GlobalBar from "@/app/shared/components/GlobalBar";
import Ribbon from "@/app/shared/components/StatusRibbon";
import AlertPopup from "@/app/shared/components/AlertPopup";
import Footer from "@/app/shared/components/Footer";

import checkRole from "@/app/lib/utils/checkRole";
import { NotificationProvider } from "@/app/lib/utils/NotificationContext";

const allowedRoles = ["admin"];

const Home = () => {
  const router = useRouter();

  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      router.push("/users/admin/profile?id=new");
    } catch (error) {
      // Handle error if needed
    } finally {
      setIsLoading(false);
    }
  };

  const performRefresh = () => {
    window.location.reload();
  };

  const handleRefresh = useCallback(() => {
    setAlertType("refresh");
    setShowAlertPopup(true);
  }, []);

  return (
    <NotificationProvider>
      <div className="flex flex-row bg-titan-white min-h-screen">
        <Sidebar />
        <div className="flex flex-col w-full p-5 gap-5">
          <GlobalBar />
          <Ribbon
            handleSave={handleSubmit}
            handleRefresh={handleRefresh}
            showSave={false}
            showBack={false}
            showEdit={false}
            showDelete={false}
            showNew={true}
            showDeactivate={false}
            showRefresh={true}
          />
          <AdminsData />
          <Footer />
        </div>

        {showAlertPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
            <AlertPopup
              imageUrl="/images/examination.gif"
              headingText="You may lose unsaved data. Do you want to refresh the page?"
              button1Text="No"
              button2Text="Yes"
              isVisible={showAlertPopup}
              onClose={(action) => {
                if (action === "trigger" && alertType === "refresh") {
                  performRefresh();
                }
                setShowAlertPopup(false);
                setAlertType("");
              }}
            />
          </div>
        )}
      </div>
    </NotificationProvider>
  );
};

export default checkRole(Home, allowedRoles);