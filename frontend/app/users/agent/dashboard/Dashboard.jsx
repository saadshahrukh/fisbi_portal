import React, { useEffect, useState } from "react";
import Charts from "@/app/users/agent/components/Charts";
import { DashboardCard } from "@/app/shared/components/Cards";
import { DataTable } from "@/app/components/Tables";
import { HiUserGroup, HiHeart } from "react-icons/hi";
import { AiOutlineEye } from "react-icons/ai";
import { LoadingComponent } from "@/app/components/LoadingBar";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { NotificationPopup } from "@/app/shared/components/Popups";

const services = new Service();

export default function Dashboard() {
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kpiLoading, setKpiLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });

  const [kpiData, setKpiData] = useState({
    totalSiteVisits: { value: 0, change: 0 },
    closingProcesses: { value: 0, change: 0 },
  });

  const redirectToProfile = useRedirect();

  const dashboardData = [
    {
      heading: "Total Site Visits Completed",
      value: kpiData.totalSiteVisits.value.toString(),
      percentage: `${kpiData.totalSiteVisits.change > 0 ? "+" : ""}${kpiData.totalSiteVisits.change}%`,
      iconComponent: HiUserGroup,
      bgImage: "/images/bg-card-1.svg",
      bgOverlayColor: "linear-gradient(220deg, #306FEA, #30BDEA)",
    },
    {
      heading: "Closing Process Completed",
      value: kpiData.closingProcesses.value.toString(),
      percentage: `${kpiData.closingProcesses.change > 0 ? "+" : ""}${kpiData.closingProcesses.change}%`,
      iconComponent: HiHeart,
      bgImage: "/images/bg-card-2.svg",
      bgOverlayColor: "linear-gradient(220deg, #DB3300, #F27160)",
    },
  ];

  const tableHeaders = [
    "Assigned Agent",
    "Request ID",
    "Status",
    "Request Date",
    "Scheduled Date",
    "Property Status",
    "Actions",
  ];

  const headerKeyMap = {
    "Assigned Agent": "assigned_agent",
    "Request ID": "request_id",
    Status: "status",
    "Request Date": "request_date",
    "Scheduled Date": "scheduled_date",
    "Property Status": "property_status",
    Actions: "actions",
  };

  const sortableHeaders = ["Assigned Agent", "Request Date", "Scheduled Date"];

  // Fetch KPI data
  useEffect(() => {
    const fetchKpis = async () => {
      setKpiLoading(true);
      try {
        const kpiResult = await services.get("agent/kpis");
        if (kpiResult && kpiResult.totalSiteVisits && kpiResult.closingProcesses) {
          setKpiData({
            totalSiteVisits: kpiResult.totalSiteVisits,
            closingProcesses: kpiResult.closingProcesses,
          });
        }
      } catch (err) {
        setNotificationData({
          title: "KPI Fetch Error",
          description: "Could not fetch dashboard KPI data.",
          color: "border-red-400",
          iconType: "danger",
        });
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3500);
      } finally {
        setKpiLoading(false);
      }
    };
    fetchKpis();
  }, []);

  // Fetch table data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const userId = localStorage.getItem("id");
      if (!userId) {
        setNotificationData({
          title: "Error",
          description: "User ID not found in localStorage.",
          color: "border-red-400",
          iconType: "danger",
        });
        setShowNotification(true);
        setLoading(false);
        setTimeout(() => setShowNotification(false), 3500);
        return;
      }

      try {
        const apiUrl = `concierge/get-site-visit-request?page=1&limit=5&id=${userId}`;
        const result = await services.get(apiUrl);

        if (result?.status && Array.isArray(result?.data)) {
          const mapped = result.data.map((item) => ({
            assigned_agent: item.assigned_agent_name || "",
            request_id: item.request_id || "",
            status: item.status || "",
            request_date: item.request_date ? item.request_date.split("T")[0] : "",
            scheduled_date: item.scheduled_date ? item.scheduled_date.split("T")[0] : "",
            property_status: item.property_status || "",
            actions: item._id,
          }));
          setFilteredData(mapped);
        } else {
          throw new Error(result?.message || "No data received.");
        }
      } catch (error) {
        setNotificationData({
          title: "Error",
          description: error.message || "Failed to fetch data.",
          color: "border-red-400",
          iconType: "danger",
        });
        setShowNotification(true);
        setFilteredData([]);
        setTimeout(() => setShowNotification(false), 3500);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleViewDetails = (rowId) => {
    redirectToProfile("agent", rowId);
  };

  const customRenderers = {
    actions: (rowId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(rowId)}
          size={20}
        />
      </div>
    ),
  };

  const hasRecords = filteredData.length > 0;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {kpiLoading
          ? [0, 1].map((i) => (
              <div key={i} className="h-[120px] bg-slate-100 rounded-xl animate-pulse" />
            ))
          : dashboardData.map((data, index) => (
              <DashboardCard
                key={index}
                heading={data.heading}
                value={data.value}
                percentage={data.percentage}
                iconComponent={data.iconComponent}
                bgImage={data.bgImage}
                bgOverlayColor={data.bgOverlayColor}
              />
            ))}
      </div>
      <Charts />
      <div className="w-full flex flex-col gap-5 bg-white rounded-lg shadow p-5 mt-6">
        <h6 className={`${styles.heading6} text-gray`}>Recent Site Visit Request</h6>
        {loading ? (
          <LoadingComponent />
        ) : hasRecords ? (
          <div className="overflow-x-auto pb-4">
            <DataTable
              headers={tableHeaders}
              data={filteredData}
              headerKeyMap={headerKeyMap}
              sortableHeaders={sortableHeaders}
              customRenderers={customRenderers}
            />
          </div>
        ) : (
          <p className="text-center text-gray-500 mt-6">No records available</p>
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
    </>
  );
}
