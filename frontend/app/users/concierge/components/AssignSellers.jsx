import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye } from "react-icons/ai";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import { LoadingComponent } from "@/app/components/LoadingBar";

const services = new Service();

const AssignSeller = ({ userId }) => {
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("all");
  const { showNotificationPopup } = useNotification();


  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userId) throw new Error("Invalid User ID");

        const result = await services.get(
          `concierge/get-concierge-seller?id=${userId}&page=1&limit=10`
        );
        if (result?.status && Array.isArray(result?.users)) {
          setUserData(result.users);
          showNotificationPopup(
            NotificationHelper.dataSuccess.title,
            NotificationHelper.dataSuccess.description,
            NotificationHelper.dataSuccess.color,
            NotificationHelper.dataSuccess.iconType
          );
        } else {
          throw new Error(
            result?.message || "Unable to load data at the moment."
          );
        }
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
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneNumber.toString();
  };

  const mapUserDataToTableRows = (data) => {
    return data.map((user) => ({
      fullName: `${user.first_name} ${user.last_name}`,
      city:
        user.current_city_with_state || user.permanent_city_with_state || "",
      contactNumber: formatPhoneNumber(user.phone_number),
      emailAddress: user.email,
      status: user.status,
      actions: user._id,
    }));
  };

  const filteredData = mapUserDataToTableRows(userData).filter((user) => {
    const matchesStatus =
      status === "all" || user.status.toLowerCase() === status;
    return matchesStatus;
  });

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full capitalize ${status === "Active"
          ? "bg-green-100 text-green-500"
          : status === "Pending"
            ? "bg-yellow-100 text-yellow-500"
            : "bg-red-100 text-red-500"
          }`}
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

  const { redirectToProfile } = useRedirect();

  const handleViewDetails = (userId) => {
    const user = userData.find((user) => user._id === userId);
    if (user) {
      redirectToProfile(user.userType, user._id);
    } else {
      console.error("User not found:", userId);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg shadow">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
          <div className="overflow-x-auto">
            <DataTable
              headers={tableHeaders}
              data={filteredData}
              headerKeyMap={headerKeyMap}
              sortableHeaders={sortableHeaders}
              customRenderers={customRenderers}
              displayMessage="No Sellers assigned yet"
            />
          </div>
        </>
      )}
    </div>
  );
};

export default AssignSeller;
