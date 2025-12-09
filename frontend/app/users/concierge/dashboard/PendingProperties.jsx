import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye } from "react-icons/ai";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";

const services = new Service();

const AssignUser = () => {
  // localStorage se id lein (make sure key is "id", check your browser Application tab)
  const userId = localStorage.getItem("id");

  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("all");

  const redirectToProfile = useRedirect();

  useEffect(() => {
    const fetchData = async () => {
      try {
        if (!userId) {
          throw new Error("User ID not found in localStorage! Please login again.");
        }

        // API URL me id as value send karo, key: userId
        const apiUrl = `concierge/get-conierge-pending-property?page=1&limit=5&userId=${userId}`;
        const result = await services.get(apiUrl);

        console.log("User ID :::::", userId);
        console.log("API URL :::::", apiUrl);
        console.log("Table :::::", result);

        if (result?.status) {
          setNotificationData({
            title: "Data Successfully Retrieved",
            description: "The list of sellers has been successfully loaded.",
            color: "border-green-400",
            iconType: "success",
          });
          setUserData(result?.agent || []);
        } else {
          throw new Error(
            result?.message || "Unable to load data at the moment."
          );
        }
      } catch (error) {
        setNotificationData({
          title: "Error Retrieving Data",
          description:
            error.message ||
            "There was an issue loading the data. Please try again later.",
          color: "border-red-400",
          iconType: "danger",
        });
      } finally {
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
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

  // Map user data to table rows
  const mapUserDataToTableRows = (data) => {
    return data.map((user) => ({
      fullName: `${user.first_name} ${user.last_name}`,
      userType: user.type || user.userType || "",
      city: user.current_city_with_state || user.permanent_city_with_state || "",
      contactNumber: formatPhoneNumber(user.phone_number),
      emailAddress: user.email,
      status: user.status || "",
      actions: user._id,
    }));
  };

  const filteredData = mapUserDataToTableRows(userData).filter((user) => {
    const matchesSearchTerm = Object.values(user).some((value) =>
      value && value.toString().toLowerCase().includes(searchTerm.toLowerCase())
    );
    const matchesStatus =
      status === "all" || (user.status && user.status.toLowerCase() === status);
    return matchesSearchTerm && matchesStatus;
  });

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${
          status === "active"
            ? "bg-green-100 text-green-500"
            : "bg-red-100 text-red-500"
        } capitalize`}
      >
        {status}
      </span>
    ),
    actions: (rowUserId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(rowUserId)}
          size={20}
        />
      </div>
    ),
  };

  const handleViewDetails = (rowUserId) => {
    const user = userData.find((user) => user._id === rowUserId);
    if (user) {
      redirectToProfile(user.type || user.userType, user._id);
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
            />
          </div>
        </>
      )}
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

export default AssignUser;
