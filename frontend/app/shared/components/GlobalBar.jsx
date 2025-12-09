import { useState, useEffect, useRef } from "react";
import SearchBar from "./SearchBar";
import { useRouter } from "next/navigation";
// import { FaUserCircle } from "react-icons/fa";
import {
  AiOutlineUser,
  AiOutlineSetting,
  AiOutlineAppstore,
  AiOutlinePlus,
} from "react-icons/ai";
import { MdOutlineBrightness1 } from "react-icons/md";
import {
  NotificationDropdown,
  NotificationPopup,
  DropdownIcon,
} from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { decryptData } from "@/app/lib/services/crypto";
import Image from "next/image";
import { userAgent } from "next/server";

const service = new Service();

const GlobalBar = () => {
  const [user, setUser] = useState({ username: "", profilePicture: "" });
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const role = decryptData(localStorage.getItem("role")) || "buyer";
  const [showNotification, setShowNotification] = useState(false);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userType, setUserType] = useState(null);
  const [userId, setUserId] = useState(null);
  const router = useRouter();
  const dropdownRef = useRef(null);

  const convertImageToBase64 = async (imageUrl) => {
    try {
      const response = await fetch(imageUrl);
      const blob = await response.blob();
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
    } catch (error) {
      console.error("Error converting image to Base64:", error);
      return "/default-profile.png"; // Fallback
    }
  };

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const username = localStorage.getItem("username") || "Guest";
        // const role = decryptData(localStorage.getItem("role"));
        const profile = localStorage.getItem("profile"); // Retrieve profile picture
        const userId = localStorage.getItem("id");

        let profilePicture = profile;
        if (profile && !profile.startsWith("data:image/")) {
          profilePicture = await convertImageToBase64(profile);
        }

        setUser({
          username,
          profilePicture: profilePicture || "/default-profile.png", // Fallback to default
        });
        setUserType(role);
        setUserId(userId);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, []);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const fetchedNotifications = [
          { id: 1, message: "New message from Alex" },
          { id: 2, message: "Your profile was viewed" },
        ];
        setNotifications(fetchedNotifications);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();
  }, []);

  const toggleDropdown = () => setIsDropdownOpen((prev) => !prev);

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleSearchChange = async (e) => {
    const term = e.target.value;
    setSearchTerm(term);

    if (term.trim()) {
      try {
        const response = await service.get(
          `/concierge/search?search=${term}&type=${role}`
        );
        if (response?.status === 200) {
          setNotificationData({
            title: "Search Successful",
            description: "Search results retrieved.",
            color: "border-green-400",
            iconType: "success",
          });
        } else {
          throw new Error(`Search failed with status: ${response.status}`);
        }
      } catch (error) {
        setNotificationData({
          title: "Search Failed",
          description: error.message || "An error occurred. Please try again.",
          color: "border-red-400",
          iconType: "danger",
        });
      } finally {
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      }
    }
  };
  const { redirectToProfile } = useRedirect();

  const handleAccountSettingClick = () => {
    if (userType) {
      redirectToProfile(userType, userId);
    } else {
      console.error("userType is not set");
    }
  };
 const handleSettingClick = () => {
    router.push("/settings"); 
    setIsDropdownOpen(false); 
  };
  return (
    <div className="flex items-center gap-7 w-full">
      {/* Search Input */}
      <div className="flex-grow">
        <SearchBar
          searchTerm={searchTerm}
          onSearchChange={handleSearchChange}
          placeholder="Search..."
        />
      </div>

      {/* Right Side Icons */}
      <div className="flex flex-row gap-2.5 relative">
        {/* Notifications */}
        <NotificationDropdown notifications={notifications} />

        {/* Settings */}
        <button
          className={`${styles.iconButton} rounded-full ${isDropdownOpen
            ? "text-white bg-dark-slate-blue"
            : "text-gray bg-white"
            } hover:text-white hover:bg-dark-slate-blue`}
          onClick={handleSettingClick}
        >
          {isDropdownOpen ? (
            <MdOutlineBrightness1 size={24} />
          ) : (
            <AiOutlineSetting size={24} />
          )}
        </button>
        {isDropdownOpen && (
          <div
            ref={dropdownRef}
            className="absolute left-1/2 transform -translate-x-1/2 top-10 mt-2 w-72 bg-white rounded-lg shadow-lg z-50"
          >
            <ul className="py-2">
              <li
                className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}
                onClick={handleAccountSettingClick}
              >
                <AiOutlinePlus size={14} color="darkslateblue" />
                <span className={`${styles.inputText} text-gray`}>
                  Account Settings
                </span>
              </li>
            </ul>
          </div>
        )}

        {/* Add & Grid View */}
        {(userType === "concierge" || userType === "admin") && <DropdownIcon />}
        <button
          className={`${styles.iconButton} rounded-md text-gray bg-white hover:text-white hover:bg-dark-slate-blue`}
        >
          <AiOutlineAppstore size={24} />
        </button>
      </div>

      {/* User Information */}
      {user && (
        <div
          className="flex items-center space-x-4 cursor-pointer"
          onClick={handleAccountSettingClick}
        >
          <span className={`${styles.heading5} text-gray`}>
            {user.username}
          </span>
          {user.profilePicture && user.profilePicture !== "" ? (
            <Image
              src={user.profilePicture}
              alt="Profile"
              className="rounded-full object-cover aspect-square"
              height={48}
              width={48}
              onError={() => setUser((prev) => ({ ...prev, profilePicture: "" }))}
            />
          ) : (
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
              <AiOutlineUser className="text-gray-600 text-[26px]" />
            </div>
          )}

        </div>
      )}

      {/* Notification Popup */}
      {showNotification && (
        <NotificationPopup
          title={notificationData.title}
          description={notificationData.description}
          color={notificationData.color}
          iconType={notificationData.iconType}
        />
      )}
    </div>
  );
};

export default GlobalBar;
