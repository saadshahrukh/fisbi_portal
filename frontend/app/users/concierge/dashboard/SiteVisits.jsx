import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye } from "react-icons/ai";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";

const services = new Service();

const AssignUser = ({ userId }) => {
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
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 5;

  const redirectToProfile = useRedirect();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (!userId) throw new Error("User ID not found in localStorage!");
      
       
        const result = await services.get(
          `concierge/get-site-visit-request?id=${userId}&page=${page}&limit=${limit}`
        );
        if (result?.status) {
          setNotificationData({
            title: "Data Successfully Retrieved",
            description: "The list has been successfully loaded.",
            color: "border-green-400",
            iconType: "success",
          });
         
          setUserData(result?.data || []); 
          setTotal(result?.total || 0); 
        } else {
          throw new Error(result?.message || "Unable to load data at the moment.");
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

    if (userId) fetchData();
  }, [userId, page]);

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
      userType: user.type || user.userType || "N/A",
      city: user.current_city_with_state || user.permanent_city_with_state || "",
      contactNumber: formatPhoneNumber(user.phone_number),
      emailAddress: user.email,
      status: user.status || "unknown", 
      actions: user._id,
    }));
  };

  const filteredData = mapUserDataToTableRows(userData).filter((user) => {
    const matchesSearchTerm = Object.values(user).some((value) =>
      value?.toString().toLowerCase().includes(searchTerm)
    );
    const matchesStatus =
      status === "all" || user.status?.toLowerCase() === status;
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

  const handleViewDetails = (userId) => {
    const user = userData.find((user) => user._id === userId);
    if (user) {
      redirectToProfile(user.type, user._id);
    }
  };
  const totalPages = Math.ceil(total / limit);

  return (
    <div className="w-full bg-white rounded-lg shadow">
      <div className="flex justify-between p-4">
        <input
          className="border rounded p-2"
          type="text"
          placeholder="Search..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
        />
        <select
          className="border rounded p-2"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>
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
          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex justify-end items-center space-x-2 p-4">
              <button
                className="px-3 py-1 border rounded"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Prev
              </button>
              <span>
                Page {page} of {totalPages}
              </span>
              <button
                className="px-3 py-1 border rounded"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          )}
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
