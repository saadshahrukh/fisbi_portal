"use client";
import { useState } from "react";
import { MdKeyboardArrowRight } from "react-icons/md";
import AlertPopup from "@/app/shared/components/AlertPopup";

const AccountSetting = ({ onNavigate }) => {
  const settingsOptions = [
  {
    id: "reset-password",
    title: "Change Password",
    description:
      "Update your account password regularly to keep your account secure and prevent unauthorized access.",
  },
  {
    id: "deactivate",
    title: "Deactivate Your Account",
    description:
      "Temporarily deactivate your account if you wish to take a break. You can reactivate it anytime by logging back in.",
  },
];


  // control your popup visibility
  const [showAlertPopup, setShowAlertPopup] = useState(false);

  // user clicked “Yes” in your AlertPopup
  const handleConfirmDeactivate = () => {
    setShowAlertPopup(false);
    // your API logic here, e.g.:
    // service.post("/api/user/deactivate", { id: localStorage.getItem("userId") });
  };

  return (
    <div className="p-6">
      <div className="divide-y rounded-md overflow-hidden shadow">
        {settingsOptions.map((option) => (
          <button
            key={option.id}
            onClick={() =>
              option.id === "deactivate"
                ? setShowAlertPopup(true)
                : onNavigate(option)
            }
            className="w-full text-left px-6 py-4 hover:bg-gray-50 group relative"
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold text-lg text-gray-800">
                  {option.title}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  {option.description}
                </div>
              </div>
              {option.id !== "deactivate" && (
                <MdKeyboardArrowRight
                  size={24}
                  className="text-gray-400 group-hover:text-gray-600"
                />
              )}
            </div>
          </button>
        ))}
      </div>

      {/* exactly your popup with no style modifications */}
      {showAlertPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <AlertPopup
            imageUrl="/images/examination.gif"
            headingText="Are you sure you want to deactivate your account?"
            button1Text="No"
            button2Text="Yes"
            isVisible={showAlertPopup}
            onClose={(action) => {
              if (action === "trigger") {
                handleConfirmDeactivate();
              } else {
                setShowAlertPopup(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
};

export default AccountSetting;
