import React, { useState, useEffect } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";
import { DynamicDropdown } from "@/app/components/DynamicComponents";
import { DataTable } from "@/app/components/Tables";
import { MdOutlineSearch } from "react-icons/md";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { decryptData } from "@/app/lib/services/crypto";
import { AiOutlineEye, AiOutlineDelete } from "react-icons/ai";
import AlertPopup from "@/app/shared/components/AlertPopup";
import Service from "@/app/lib/services/api.services";
import StatusBar from "@/app/visit-requests-view/components/StatusBar"
import { useRedirect } from "@/app/lib/utils/Redirect";

const services = new Service();

export const SiteVisitRequests = () => {
  const {redirectToSiteVisit} = useRedirect();
  const userID = localStorage.getItem("id");
  const role = decryptData(localStorage.getItem("role"));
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
  const [requestData, setRequestData] = useState([]);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);

  const [selectedRequest, setSelectedRequest] = useState(null);

  // Helper function to format date
  const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  };

  const fetchData = async (currentStatus) => {
    setLoading(true);
    let endpoint = "concierge/get-site-visit-request?page=1&limit=10";

    try {
    
      // Determine endpoint based on role and status
     if (role === "agent") {
  endpoint =
    currentStatus === "all"
      ? "concierge/get-site-visit-request?page=1&limit=10"
      : `concierge/get-site-visit-request?page=1&limit=10&id=${userID}`;
} else if (role === "concierge") {
  endpoint =
    currentStatus === "all"
      ? `concierge/get-site-visit-request?page=1&limit=10&id=${userID}`
      : `concierge/get-site-visit-request?page=1&limit=10&id=${userID}`;
}


      const result = await services.get(endpoint);
      if (result?.status && result?.siteVisitRequest?.length) {
        setRequestData(result.siteVisitRequest);
        console.log("Data :::::", result);
        setNotificationData({
          title: "Data Successfully Retrieved",
          description: "The list of requests has been successfully loaded.",
          color: "border-green-400",
          iconType: "success",
        });
      } else {
        throw new Error(result?.message || "No data available at the moment.");
      }
    } catch (error) {
      setNotificationData({
        title: "Error Retrieving Data",
        description: error.message || "Unable to load data.",
        color: "border-red-400",
        iconType: "danger",
      });
    } finally {
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(status);
  }, [status]);

  const handleSearchChange = (e) => setSearchTerm(e.target.value.toLowerCase());
  const handleStatusChange = (e) => setStatus(e.target.value);

  const tableHeaders = [
    "Request ID",
    "Property ID",
    "Property Name",
    "Request Date",
    "Status",
    "Agent Name",
    "Actions",
  ];

  const headerKeyMap = {
    "Request ID": "request_id",
    "Property ID": "property_id",
    "Property Name": "property_name",
    "Request Date": "request_date",
    Status: "status",
    "Agent Name": "agent_name",
    Actions: "actions",
  };

  const sortableHeaders = ["Property Name", "Request Date"];

  const filteredData = requestData
    .map((request) => ({
      request_id: request.request_id,
      property_id: request.property_id.property_generated_id,
      property_name: request.property_id.property_name || "N/A",
      request_date: formatDate(request.create_at),
      status: request.status || "Pending",
      agent_name: request.agent_id
        ? `${request.agent_id.first_name} ${request.agent_id.last_name}`
        : "Unassigned",

      actions: request._id,  
    }))
    .filter((request) => {
      const matchesSearchTerm = Object.values(request).some((value) =>
        value.toString().toLowerCase().includes(searchTerm)
      );
      const matchesStatus =
        status === "all" || request.status.toLowerCase() === status;
      return matchesSearchTerm && matchesStatus;
    });

  const handleViewDetails = (requestId) => {
    redirectToSiteVisit(requestId);
  };

  const handleDeleteRequest = (requestId) => {
    setShowAlertPopup(true);
    setSelectedUserId(requestId);
    // debugger
    return
    
  };

  const confirmDelete = async () => {
    try {
      // debugger
      const result = await services.delete(`concierge/delete-site-visit/${selectedUserId}`);

      if (result?.status) {
        setRequestData(requestData.filter((req) => req._id !== selectedUserId));

        setNotificationData(
          NotificationHelper.userDeleted.title,
          NotificationHelper.userDeleted.description,
          NotificationHelper.userDeleted.color,
          NotificationHelper.userDeleted.iconType);

        router.push("/visit-requests-view");
      } else {
        throw new Error(result?.message || "Failed to delete user.");
      }
    } catch (error) {
      setNotificationData(
        NotificationHelper.deletionFailed.title,
        error.message || NotificationHelper.deletionFailed.description,
        NotificationHelper.deletionFailed.color,
        NotificationHelper.deletionFailed.iconType
      );
    } finally {
      setShowAlertPopup(false);
    }
  };

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${
          status === "Responded"
            ? "bg-green-100 text-green-500"
            : "bg-yellow-100 text-yellow-500"
        }`}
      >
        {status}
      </span>
    ),
    actions: (value) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(value)}
          size={20}
        />
        <AiOutlineDelete
          className="text-red-500 cursor-pointer"
          onClick={() => handleDeleteRequest(value)}
          size={20}
        />
      </div>
    ),
  };

  return (
    <div className="w-full bg-white rounded-lg shadow p-5">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
        
          <div className="flex justify-between items-center mb-4">
            <DynamicDropdown
              name="status"
              value={status}
              onChange={handleStatusChange}
              options={[
                { value: "all", label: "All" },
                { value: "pending", label: "Pending" },
                { value: "responded", label: "Responded" },
              ]}
              width="w-full md:w-1/3"
            />
            <div className="flex items-center mt-2.5 relative w-full md:w-1/3">
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search..."
                className={`${styles.inputText} pl-10 py-3 rounded-md text-gray-400 focus:outline-none w-full`}
              />
              <MdOutlineSearch
                className="absolute left-3 text-gray-400"
                size={18}
              />
            </div>
          </div>
          <div className="overflow-x-clip">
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

      {showAlertPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <AlertPopup
            imageUrl="/images/examination.gif"
            headingText={`Are you sure you want to delete this record?`}
            button1Text="No"
            button2Text="Yes"
            isVisible={showAlertPopup}
            onClose={(action) => {
              if (action === "trigger") {
                confirmDelete();
              } else {
                setShowAlertPopup(false);
              }
            }}
          />
        </div>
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
