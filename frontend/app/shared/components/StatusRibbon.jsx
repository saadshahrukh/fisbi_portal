import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { LoadingScreen } from "@/app/components/LoadingBar";
import {
  AiOutlineEdit,
  AiOutlineDelete,
  AiOutlinePlus,
  AiOutlineStop,
  AiOutlineSave,
  AiOutlineArrowLeft,
  AiOutlineSync,
  AiOutlineUnorderedList,
} from "react-icons/ai";
import StatusManager from "@/app/shared/components/StatusManager";
import { NotificationPopup } from "@/app/shared/components/Popups";
import NotificationHelper from "@/app/lib/utils/notifications";
import { decryptData } from "@/app/lib/services/crypto";
import Service from "@/app/lib/services/api.services";
import styles from "@/app/styles/styles";

import AlertPopup from "@/app/shared/components/AlertPopup";

const currentUserId = typeof window !== "undefined" ? localStorage.getItem("id") : null;

const StatusRibbon = ({ handleSave, handleEdit, handleRefresh, handleDelete, showSave = true,
  showEdit = true,
  showDelete = true,
  showNew = true,
  showDeactivate = true,
  showBack = true,
  showRefresh = true }) => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dropdownRef = useRef(null);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [userData, setUserData] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [userId, setUserId] = useState(null);
  const [propertyId, setPropertyId] = useState(null);
  const [deactivated, setDeactivated] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [notification, setNotification] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);

  const service = new Service();
  const userRole = decryptData(localStorage.getItem("role"));
  const segments = pathname.split("/").filter(Boolean); // removes empty segments
  let standingRoute = segments[1] || segments[0] || ""; // second-level route
  const url = `${pathname}?${new URLSearchParams(searchParams).toString()}`;

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  const fetchUserStatus = async () => {
    if (!userId) return;

    const routeMap = {
      admin: "admin/get-admin-status",
      concierge: "concierge/get-concierge-status",
      buyer: "concierge/get-user-status",
      seller: "concierge/get-user-status",
      agent: "agent/get-agent-status",
      broker: "broker/get-broker-status",
      property: "property/get-property-status",
      vendor: "vendor/get-vendor-status"
    };
    let hitUrl = routeMap[standingRoute];
    if (!hitUrl) return console.error("Undefined path");

    try {
      if (propertyId) {
        hitUrl = routeMap?.property
        standingRoute = "property"
      }
      const response = await service.get(`${hitUrl}/${propertyId ? propertyId : userId}`);
      const userStatus = response?.userStatus;

      if (userStatus) {
        setDeactivated(userStatus.disable || false);
        showNotificationPopup("Status Retrieved", "User status was successfully retrieved.", "border-green-400", "success");
      }
    } catch (error) {
      showNotificationPopup("Error Retrieving Status", error.message || "Failed to retrieve user status.", "border-red-400", "danger");
    }
  };
  const showNotificationPopup = (title, description, color, iconType) => {
    setNotificationData({ title, description, color, iconType });
    setShowNotification(true);
  };

  const toggleUserStatus = async () => {
    const routeMap = {
      admin: ["admin", "admin"],
      buyer: ["concierge", "user"],
      seller: ["concierge", "user"],
      agent: ["agent", "agent"],
      broker: ["broker", "broker"],
      vendor: ["vendor", "vendor"],
      property: ["property", "property"],
    };

    let [hitUrl, hitUrl2] = routeMap[propertyId ? "property" : standingRoute] || [];
    if (!hitUrl || !hitUrl2) return console.error("Undefined path");

    try {
      const response = await service.get(`${hitUrl}/disable-${hitUrl2}?userId=${propertyId ? propertyId : userId}`);
      if (response.status) {
        setDeactivated((prev) => !prev);
        showNotificationPopup(
          deactivated ? "User Activated" : "User Deactivated",
          `The user has been ${deactivated ? "activated" : "deactivated"} successfully.`,
          "border-green-400",
          "success"
        );
        window.location.reload();
      }
    } catch (error) {
      showNotificationPopup("Error Changing Status", error.message || "Failed to change user status.", "border-red-400", "danger");
    } finally {
      router.refresh();
    }
  };

  // Handle Save Button
  const handleSaveClick = async () => {
    if (isSaving) return;

    setIsSaving(true);
    try {
      await handleSave();
      showNotificationPopup("Profile Saved", "Your profile has been saved successfully.", "border-green-400", "success");
    } catch (error) {
      showNotificationPopup("Save Failed", error.message || "Something went wrong while saving.", "border-red-400", "danger");
    } finally {
      setIsSaving(false);
    }
  };

  // Handle New Button
  const handleNewClick = () => {
    const map = {
      admin: "/users/admin/profile?id=new",
      concierge: "/users/concierge/profile?id=new",
      vendor: "/users/vendor/profile?id=new",
      agent: "/users/agent/profile?id=new",
      buyer: "/users/buyer/profile?id=new",
      seller: "/users/seller/profile?id=new",
      broker: "/users/broker/profile?id=new",
    };
    const target = map[standingRoute];
    if (target) {
      router.push(target);
    } else {
      console.error("No 'new' route defined for path:", standingRoute);
    }
  };

  const handleDeleteClick = handleDelete;

  const handleRefreshClick = handleRefresh;

  // Grab ID once
  useEffect(() => {
    const id = searchParams.get("id");
    const property_id = searchParams.get("propertyId");
    if (id) setUserId(id);
    if (property_id) setPropertyId(property_id);
  }, [searchParams]);

  // Fetch user status if ID is present
  useEffect(() => {
    if (userId) fetchUserStatus();
  }, [userId]);

  // Auto-dismiss notifications
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => setNotification(null), 3000);
    return () => clearTimeout(timer);
  }, [notification]);

  const buttonConfig = [
    showBack && {
      icon: AiOutlineArrowLeft,
      onClick: () => {
        if (isEditing) setIsEditing(false);
        router.back();
      },
      roles: ["admin", "concierge", "buyer", "seller", "agent", "vendor", "broker"],
    },
    showNew && {
      icon: AiOutlinePlus,
      label: "New",
      onClick: handleNewClick,
      roles: ["admin", "concierge"],
    },
    showEdit && {
      icon: AiOutlineEdit,
      label: "Edit",
      onClick: () => {
        setIsEditing(true);
        handleEdit();
      },
      roles: ["admin", "concierge"],
    },
    showRefresh && {
      icon: AiOutlineSync,
      label: "Refresh",
      onClick: handleRefreshClick,
      roles: ["admin", "concierge", "buyer", "seller", "agent", "vendor", "broker"],
    },
    showDelete && userId !== currentUserId && {
      icon: AiOutlineDelete,
      label: "Delete",
      onClick: handleDeleteClick,
      roles: ["admin", "concierge"],
    },
    showDeactivate && userId !== currentUserId && {
      icon: AiOutlineStop,
      label: deactivated ? "Activate" : "Deactivate",
      onClick: toggleUserStatus,
      roles: ["admin", "concierge"],
    },
  ].filter(Boolean);


  const renderButtons = (filter) => {
    const buttonsToRender = [];

    // When creating a new user, show only Back and Save
    if (userId === "new" || isEditing) {
      buttonsToRender.push(
        {
          icon: AiOutlineArrowLeft,
          onClick: () => {
            if (isEditing) setIsEditing(false);
            router.back();
          },
        },
        showSave && {
          icon: AiOutlineSave,
          label: isSaving ? "Saving..." : "Save",
          onClick: async () => {
            await handleSaveClick();
            setIsEditing(false);
          },
        }
      );
    }
    else {
      buttonsToRender.push(
        ...buttonConfig.filter((btn) => btn.roles.includes(userRole))
      );
    }

    return buttonsToRender.map((btn, idx) => (
      <button
        key={idx}
        className={`${filter} ${styles.labelText} flex flex-row items-center gap-2 text-gray mx-2 hover:text-dark-slate-blue`}
        onClick={btn.onClick}
      >
        <btn.icon />
        {btn.label}
      </button>
    ));
  };

  return (
    <>
      {isSaving && (
        <div className="fixed inset-0 z-50 bg-white bg-opacity-40 flex items-center justify-center">
          <LoadingScreen text="Saving ..." />
        </div>
      )}
      <div className="relative bg-white p-5 rounded-lg shadow flex items-center justify-between">
        <div className="flex items-center gap-5">
          <button onClick={() => router.back()} className="md:hidden flex items-center text-gray">
            <AiOutlineArrowLeft />
          </button>
          <button onClick={() => setShowDropdown(!showDropdown)} className="md:hidden flex items-center text-gray">
            <AiOutlineUnorderedList />
          </button>
          {showDropdown && (
            <div ref={dropdownRef} className="absolute bg-white shadow-lg rounded-lg z-50">
              {renderButtons("px-3 py-2")}
            </div>
          )}
          <div className="hidden md:flex">{renderButtons("hidden md:flex")}</div>
        </div>

        <div className="flex items-center">

          {userId &&
            userId !== "new" &&
            userId !== currentUserId && (
              <StatusManager
                userId={propertyId || userId}
                link={propertyId ? "property" : standingRoute}
                onStatusChange={() => { }}
                onReasonChange={() => { }}
              />
            )}
        </div>

        {showNotification && (
          <NotificationPopup
            title={notificationData.title}
            description={notificationData.description}
            color={notificationData.color}
            iconType={notificationData.iconType}
          />
        )}
      </div>
    </>
  );

};

export default StatusRibbon;