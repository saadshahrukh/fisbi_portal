import { useState, Fragment, useRef } from "react";
import Link from 'next/link';
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import { CiViewList } from "react-icons/ci";
import { FiInfo, FiSave } from "react-icons/fi";
import { FaSave } from "react-icons/fa";
import LinkedAccount from "./LinkedAccount";
import SettingsSidebar from "./SettingsSidebar";
import DummySettingComponent from "./DummySettingComponent";
import AccountSetting from "./AccountSetting";
import Preferences from "./Preferences";
import ResetPassword from "./ResetPassword";
import NotificationPreference from "./NotificationPreference";
import FavProperties from "./FavProperties";
import HelpSupport from "./HelpSupport";
import Questions from "./Questions";
import Tickets from "./Tickets";
import Legal from "./Legal";

const settingTabs = [
  {
    id: "account",
    title: "Account Settings",
    description:
      "Manage your personal information, change your password, and update account security settings.",
    icon: "FaUserCog",
  },
  {
    id: "notifications",
    title: "Notification Preferences",
    description:
      "Customize how and when you receive alerts, emails, and in-app notifications.",
    icon: "FaBell",
  },
  {
    id: "preferences",
    title: "Preferences",
    description:
      "Set your default app behavior, appearance, and other personal preferences.",
    icon: "FaHeart",
  },
  {
    id: "linked",
    title: "Linked Accounts",
    description:
      "Connect or disconnect external accounts such as Google, Facebook, or other integrations.",
    icon: "FaLink",
  },
  {
    id: "support",
    title: "Help and Support",
    description:
      "Access FAQs, contact customer support, or open a ticket for assistance.",
    icon: "FaQuestionCircle",
  },
  {
    id: "legal",
    title: "Legal and Compliance",
    description:
      "Review our terms of service, privacy policy, and other legal or compliance-related information.",
    icon: "FaSearch",
  },
];


const Setting = () => {
  const [saveAction, setSaveAction] = useState(null);
  const [navigationStack, setNavigationStack] = useState([]);
  const currentTab = navigationStack[navigationStack.length - 1];

  const handleSave = () => {
    if (currentTab?.id === "linked") {
      // Access LinkedAcc's save functionality
      saveRef.current?.saveLinks();
    }
  };

  // Pass ref to LinkedAcc component
  const saveRef = useRef();
  const handleBack = () => {
    setNavigationStack((prev) => prev.slice(0, -1));
  };

  const handleNavigate = (tab) => {
    setNavigationStack((prev) => [...prev, tab]);
  };

  return (
    <div className="p-4">
      {/* Modified topBar */}
      <div className="bg-white p-4 rounded-md shadow mb-4 flex items-center justify-between">
        <div className="flex items-center text-lg font-semibold">
          {navigationStack.length > 0 && (
            <button
              onClick={handleBack}
              className="mr-4 text-gray-600 hover:text-gray-900"
            >
              <MdKeyboardArrowLeft size={24} />
            </button>
          )}
          <div className="flex items-center gap-2">
            <span className="text-gray-800 font-semibold text-xl">
              Settings
            </span>
            {navigationStack.map((tab) => (
              <Fragment key={tab.id}>
                <MdKeyboardArrowRight size={20} className="text-gray-400" />
                <span className="text-gray-400 text-[16px]">{tab.title}</span>
              </Fragment>
            ))}
          </div>
        </div>
        {/* Conditional Save Button  */}
        <div className="flex items-center gap-4">
          {currentTab?.id === "linked" && (
            <>
              <div className="relative group">
                <FiInfo className="text-gray-400 hover:text-gray-600 cursor-pointer" />
                <div className="hidden group-hover:block absolute right-0 top-6 w-48 p-2 bg-gray-100 shadow-lg rounded-md text-sm">
                  URLs will be verified before appearing on your profile
                </div>
              </div>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-primary text-gray-800 px-4 py-2 text-[20px] font-medium "
              >
                <FaSave /> Save
              </button>
            </>
          )}
        </div>
        {/* Conditional create ticket button  */}
        <div className="flex items-center gap-4">
          {currentTab?.id === "tickets" && (
            <>   
              <Link
                href = "/login"
                className="flex items-center gap-2 bg-primary text-gray-800 px-4 py-2 text-[20px] font-medium "
              >
                <CiViewList size={28} /> Generate Ticket
              </Link>
            </>
          )}
        </div>
      </div>

      <div className="bg-white rounded-md shadow overflow-hidden">
        {!currentTab ? (
          <SettingsSidebar tabs={settingTabs} onSelect={handleNavigate} />
        ) : currentTab.id === "account" ? (
          <AccountSetting onNavigate={handleNavigate} />
        ) : currentTab.id === "reset-password" ? (
          <ResetPassword />
        ) : currentTab.id === "notifications" ? (
          <NotificationPreference />
        ) : currentTab.id === "preferences" ? (
          <Preferences onNavigate={handleNavigate} />
        ) : currentTab.id === "fav-properties" ? (
          <FavProperties />
        ) : currentTab.id === "linked" ? (
          <LinkedAccount ref={saveRef} />
        ) : currentTab.id ==="support" ? (
          <HelpSupport onNavigate={handleNavigate} />
        ) : currentTab.id === "questions" ? (
          < Questions  />
        ) : currentTab.id === "tickets" ? (
          <Tickets />
        ) : currentTab.id === "legal" ? (
          <Legal />
        )
        :(
          <DummySettingComponent title={currentTab.title} />
        )}
      </div>
    </div>
  );
};

export default Setting;
