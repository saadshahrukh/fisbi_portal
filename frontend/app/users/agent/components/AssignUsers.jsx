import React, { useEffect, useState } from "react";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye } from "react-icons/ai";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from "@/app/lib/utils/NotificationContext";

const services = new Service();
const getLocalStorageId = () => localStorage.getItem("id");

const AssignUser = ({ userId }) => {
  const [assignedUsers, setAssignedUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");

  const { showNotificationPopup } = useNotification();
  const { redirectToProfile } = useRedirect();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const id = userId || getLocalStorageId();
        if (!id) {
          showNotificationPopup(
            NotificationHelper.userIdMissing.title,
            NotificationHelper.userIdMissing.description,
            NotificationHelper.userIdMissing.color,
            NotificationHelper.userIdMissing.iconType
          );
          setLoading(false);
          return;
        }

        const result = await services.get(
          `agent/get-agent-users?id=${id}&page=1&limit=10`
        );

        if (!result?.status || !Array.isArray(result.users)) {
          throw new Error(result.message || "Failed to fetch users.");
        }

        setAssignedUsers(result.users);
        showNotificationPopup(
          NotificationHelper.dataSuccess.title,
          NotificationHelper.dataSuccess.description,
          NotificationHelper.dataSuccess.color,
          NotificationHelper.dataSuccess.iconType
        );
      } catch (error) {
        showNotificationPopup(
          NotificationHelper.dataLoadError.title,
          error.message || NotificationHelper.dataLoadError.description,
          NotificationHelper.dataLoadError.color,
          NotificationHelper.dataLoadError.iconType
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const tableHeaders = [
    "Full Name",
    "Role",
    "City",
    "Contact Number",
    "Email Address",
    "Status",
    "Actions",
  ];

  const headerKeyMap = {
    "Full Name": "fullName",
    Role: "userType",
    City: "city",
    "Contact Number": "contactNumber",
    "Email Address": "emailAddress",
    Status: "status",
    Actions: "actions",
  };

  const sortableHeaders = ["Full Name", "City"];

  const formatPhoneNumber = (phoneNumber) => {
    if (!phoneNumber) return "";
    const cleaned = phoneNumber.toString().replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : phoneNumber;
  };

  const mapUserDataToTableRows = (data) => {
    return data.map((user) => ({
      fullName: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
      userType:
        user.user_type?.charAt(0).toUpperCase() + user.user_type?.slice(1) || "",
      city:
        user.current_city_with_state || user.permanent_city_with_state || "",
      contactNumber: formatPhoneNumber(user.phone_number),
      emailAddress: user.email || "",
      status: user.status,
      actions: user._id,
    }));
  };

  const filteredData = mapUserDataToTableRows(assignedUsers).filter((user) => {
    return status === "all" || user.status.toLowerCase() === status;
  });

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${
          status === "Active"
            ? "bg-green-100 text-green-500"
            : "bg-red-100 text-red-500"
        } capitalize`}
      >
        {status}
      </span>
    ),
    actions: (userId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(userId)}
          size={20}
        />
      </div>
    ),
  };

  const handleViewDetails = (userId) => {
    const user = assignedUsers.find((user) => user._id === userId);
    if (user) {
      redirectToProfile(user.user_type, user._id);
    } else {
      console.error("User not found:", userId);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg shadow">
      {loading ? (
        <LoadingComponent />
      ) : (
        <div className="overflow-x-auto">
          <DataTable
            headers={tableHeaders}
            data={filteredData}
            headerKeyMap={headerKeyMap}
            sortableHeaders={sortableHeaders}
            customRenderers={customRenderers}
          />
        </div>
      )}
    </div>
  );
};

export default AssignUser;
