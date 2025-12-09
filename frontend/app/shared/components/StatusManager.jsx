import { useState, useEffect } from "react";
import Service from "@/app/lib/services/api.services";
import { NotificationPopup } from "./Popups";
import styles from "@/app/styles/styles";

const StatusManager = ({
  userId,
  currentStatus,
  currentReason,
  onStatusChange,
  onReasonChange,
  link,
}) => {
  const [status, setStatus] = useState(currentStatus || "");
  const [statusReason, setStatusReason] = useState(currentReason || "");
  const [statusOptions] = useState(["Active", "Inactive", "Pending"]);
  const reasonOptionsByRoleAndStatus = {

    admin: {
      Active: [],
      Inactive: [
        "On Vacation",
        "On Leave",
        "System Maintenance"
      ]
    },
    vendor: {
      Active: [
        "Open",
        "Engaged",
        "Preferred"
      ],
      Inactive: [
        "Setting Up",
        "Verification Pending",
        "Temporarily Unavailable",
        "Retired Service",
        "Suspended",
        "Archived"
      ],
      Pending: [
        "In Review",
        "In Complete",
        "Document Pending"
      ]
    },
    broker: {
      Active: [],
      Inactive: [
        "No Recent Activity",
        "No Active Buyers/Deals",
        "Unresponsive Broker",
        "Buyer Complaints",
        "Platform Misuse",
        "Suspicious Account",
        "Paused by Broker",
        "Under Internal Review"
      ],
      Pending: [
        "In Review",
        "In Complete",
        "Document Pending"
      ]
    },
    seller: {
      Active: [
        "Active Listing",
        "Under Negotiation",
        "Under Contract",
        "Closing",
        "Withdrawn"
      ],
      Inactive: [
        "Paused",
        "Not Actively Selling"
      ],
      Pending: [
        "Pending Review",
        "Pending Verification",
        "Incomplete Listing",
        "Document Pending"
      ]
    },
    buyer: {
      Active: [
        "Engaged",
        "Interested",
        "Waiting for Response",
        "Negotiation",
        "Under Contract",
        "Closing",
        "Withdrawn"
      ],
      Inactive: [
        "Paused",
        "Not Interested",
        "Deferred",
        "Lost Interest"
      ],
      Pending: [
        "In Review",
        "In Complete",
        "Document Pending"
      ],
      Unqualified: [
        "No Finance"
      ]
    },
    agent: {
      Active: [],
      Inactive: [
        "Off Duty",
        "Vacation",
        "Sick Leave",
        "Terminated",
        "Resigned"
      ],
      Pending: [
        "In Review",
        "In Complete",
        "Document Pending"
      ]
    },
    concierge: {
      Active: [],
      Inactive: [
        "Off Duty",
        "Vacation",
        "Sick Leave",
        "Terminated",
        "Resigned"
      ],
      Pending: [
        "In Review",
        "In Complete",
        "Document Pending"
      ]
    },
    property: {
      Available: [],
      Active: [],
      Inactive: [
        "Withdrawn",
        "Maintenance",
        "Expired"
      ],
      "On Hold": [
        "Draft",
        "Pending Documentation",
        "Pending Inspection"
      ],
      "Under Contract (Contingent)": [],
      "Pending Close": [],
      Sold: [],
      Cancelled: []
    },
    deal: {
      Active: [],
      Completed: [],
      Failed: []
    }
  };

  const getReasonOptions = (role, status) => {
    return (
      reasonOptionsByRoleAndStatus?.[role]?.[status] ??
      reasonOptionsByRoleAndStatus?.["default"]?.[status] ??
      []
    );
  };

  const [statusReasonOptions, setStatusReasonOptions] = useState(
    getReasonOptions(link, status)
  );
  const [isNotificationVisible, setIsNotificationVisible] = useState(false);
  const [notificationDetails, setNotificationDetails] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });

  const service = new Service();
  useEffect(() => {
    setStatusReasonOptions(getReasonOptions(link, status));
  }, [link, status]);
  useEffect(() => {
    if (!userId || !link) return;
    if (status && statusReason) return;

    let url = "";
    switch (link) {
      case "agent":
        url = `agent/get-agent-status/${userId}`;
        break;
      case "admin":
        url = `admin/get-admin-status/${userId}`;
        break;
      case "broker":
        url = `broker/get-broker-status/${userId}`;
        break;
      case "property":
        url = `property/get-property-status/${userId}`;
        break;
      case "concierge":
        url = `concierge/get-concierge-status/${userId}`;
        break;
      case "vendor":
        url = `vendor/get-vendor-status/${userId}`;
        break;
      default:
        url = `concierge/get-user-status/${userId}`;
    }

    service
      .get(url)
      .then((response) => {
        const payload = response.userStatus;
        if (payload) {
          setStatus(payload.status);
          setStatusReason(payload.sub_status ?? payload.subStatus ?? "");
        }
      })
      .catch((error) => {
        displayNotification(
          "Error Fetching Status",
          error.message || "Unable to retrieve status.",
          "border-red-400",
          "danger"
        );
      });
  }, [userId, link]);

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    if (newStatus === status) return;

    let endpoint = "";
    switch (link) {
      case "broker":
        endpoint = `broker/change-user-status?userId=${userId}&status=${newStatus}`;
        break;
      case "agent":
        endpoint = `agent/change-agent-status?userId=${userId}&status=${newStatus}`;
        break;
      case "vendor":
        endpoint = `vendor/change-vendor-status?userId=${userId}&status=${newStatus}`;
        break;
      case "property":
        endpoint = `property/change-property-status?propertyId=${userId}&status=${newStatus}`;
        break;
      case "admin":
        endpoint = `admin/change-admin-status?userId=${userId}&status=${newStatus}`;
        break;
      case "concierge":
        endpoint = `concierge/change-concierge-status?userId=${userId}&status=${newStatus}`;
        break;
      default:
        endpoint = `concierge/change-user-status?userId=${userId}&status=${newStatus}`;
    }

    service
      .get(endpoint)
      .then((response) => {
        if (response?.status) {
          setStatus(newStatus);
          onStatusChange(newStatus);
          displayNotification(
            "Status Updated",
            "The status has been successfully updated.",
            "border-green-400",
            "success"
          );
        }
      })
      .catch((error) => {
        displayNotification(
          "Status Update Failed",
          error.message || "Failed to update the status.",
          "border-red-400",
          "danger"
        );
      });
  };

  const handleReasonChange = (e) => {
    const newReason = e.target.value;
    if (newReason === statusReason) return;

    let endpoint = "";
    switch (link) {
      case "broker":
        endpoint = `broker/change-user-sub-status?userId=${userId}&subStatus=${newReason}`;
        break;
      case "vendor":
        endpoint = `vendor/change-vendor-sub-status?userId=${userId}&subStatus=${newReason}`;
        break;
      case "agent":
        endpoint = `agent/change-agent-sub-status?userId=${userId}&subStatus=${newReason}`;
        break;
      case "property":
        endpoint = `property/change-property-sub-status?propertyId=${userId}&subStatus=${newReason}`;
        break;
      case "admin":
        endpoint = `admin/change-admin-sub-status?userId=${userId}&subStatus=${newReason}`;
        break;
      case "concierge":
        endpoint = `concierge/change-concierge-sub-status?userId=${userId}&subStatus=${newReason}`;
        break;
      default:
        endpoint = `concierge/change-user-sub-status?userId=${userId}&subStatus=${newReason}`;
    }

    service
      .get(endpoint)
      .then((response) => {
        if (response?.status) {
          setStatusReason(newReason);
          onReasonChange(newReason);
          displayNotification(
            "Reason Updated",
            "The status reason has been successfully updated.",
            "border-green-400",
            "success"
          );
        }
      })
      .catch((error) => {
        displayNotification(
          "Reason Update Failed",
          error.message || "Failed to update the status reason.",
          "border-red-400",
          "danger"
        );
      });
  };

  const displayNotification = (title, description, color, iconType) => {
    setNotificationDetails({ title, description, color, iconType });
    setIsNotificationVisible(true);
    setTimeout(() => setIsNotificationVisible(false), 3000);
  };

  const getStatusIndicatorColor = (status) => {
    const s = String(status).trim().toLowerCase();
    switch (s) {
      case "active":
        return "bg-green-500";
      case "inactive":
        return "bg-red-500";
      case "pending":
        return "bg-yellow-500";
      default:
        return "bg-gray-500";
    }
  };

  return (
    <div className="flex flex-row gap-5">
      <div className="flex items-center gap-5">
        <span className={`${styles.buttonText} text-gray`}>Status : </span>
        <div className="relative flex items-center">
          <span
            className={`w-2.5 h-2.5 rounded-full ${getStatusIndicatorColor(
              status
            )}`}
          ></span>
          <select
            value={status}
            onChange={handleStatusChange}
            className={`${styles.inputText} rounded-md border-none focus:outline-none ml-2 pr-8`}
          >
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
      {statusReasonOptions.length > 0 && (
        <div className="flex items-center gap-5">
          <span className={`${styles.buttonText} text-gray`}>Reason : </span>
          <div className="relative flex items-center">
            <select
              value={statusReason}
              onChange={handleReasonChange}
              className={`${styles.inputText} rounded-md border-none focus:outline-none ml-2 pr-8`}
            >
              <option value="">None</option>
              {statusReasonOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {isNotificationVisible && (
        <NotificationPopup
          title={notificationDetails.title}
          description={notificationDetails.description}
          color={notificationDetails.color}
          iconType={notificationDetails.iconType}
        />
      )}
    </div>
  );
};

export default StatusManager;