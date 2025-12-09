import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye } from "react-icons/ai";
import { LoadingComponent } from "@/app/components/LoadingBar";

const services = new Service();

const Tickets = () => {
  const [ticketsData, setTicketsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });

  // Dummy data for demonstration
  const dummyTickets = [
    {
      id: 1,
      requestNumber: "REQ-001",
      requestType: "Support Ticket",
      dateRequested: "2024-03-15",
      status: "Approved"
    },
    {
      id: 2,
      requestNumber: "REQ-002",
      requestType: "Feature Request",
      dateRequested: "2024-03-16",
      status: "Pending"
    },
    {
      id: 3,
      requestNumber: "REQ-003",
      requestType: "Bug Report",
      dateRequested: "2024-03-17",
      status: "Not Approved"
    }
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Replace with actual API call
        // const result = await services.get(`tickets/get-tickets?page=1&limit=10`);
        
        // Using dummy data temporarily
        setTicketsData(dummyTickets);
        setNotificationData({
          title: "Tickets Loaded Successfully",
          description: "Tickets data has been successfully retrieved.",
          color: "border-green-400",
          iconType: "success",
        });
      } catch (error) {
        console.error("Error fetching tickets:", error);
        setNotificationData({
          title: "Error Loading Tickets",
          description: error.message || "There was an issue loading tickets.",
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
  }, []);

  const tableHeaders = [
    "Request No.",
    "Request Type",
    "Date Requested",
    "Status",
    "Actions",
  ];

  const headerKeyMap = {
    "Request No.": "requestNumber",
    "Request Type": "requestType",
    "Date Requested": "dateRequested",
    "Status": "status",
    "Actions": "actions",
  };

  const sortableHeaders = ["Request No.", "Date Requested"];

  const mapTicketDataToTableRows = (data) => {
    return data.map((ticket) => ({
      requestNumber: ticket.requestNumber,
      requestType: ticket.requestType,
      dateRequested: new Date(ticket.dateRequested).toLocaleDateString(),
      status: ticket.status,
      actions: ticket.id,
    }));
  };

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${
          status === "Approved"
            ? "bg-green-100 text-green-600"
            : status === "Not Approved"
            ? "bg-red-100 text-red-600"
            : "bg-yellow-100 text-yellow-600"
        } capitalize`}
      >
        {status}
      </span>
    ),
    actions: (ticketId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewTicket(ticketId)}
          size={20}
        />
      </div>
    ),
  };

  const handleViewTicket = (ticketId) => {
    // Add actual view logic when API is ready
    console.log("Viewing ticket:", ticketId);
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
              data={mapTicketDataToTableRows(ticketsData)}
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

export default Tickets;