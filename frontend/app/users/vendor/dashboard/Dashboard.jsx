"use client"
import Charts from "../components/Charts";
import React, { useEffect, useState } from "react";
import { DashboardCard } from "@/app/shared/components/Cards";
import { DataTable } from "@/app/components/Tables";
import { HiUserGroup, HiHeart } from "react-icons/hi";
import { AiOutlineEye } from "react-icons/ai";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { useRedirect } from "@/app/lib/utils/Redirect";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";

const services = new Service()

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
    activeCollaborations: { value: 0, change: 0 },
    collaborationSatisfaction: { value: 0, change: 0 },
  });

  const redirectToProfile = useRedirect();


      // Fetch KPI data
  useEffect(() => {
    const fetchKpis = async () => {
      setKpiLoading(true);
      try {
        const kpiResult = await services.get("vendor/kpis");
        if (kpiResult && kpiResult.activeCollaborations && kpiResult.collaborationSatisfaction) {

          setKpiData({
            activeCollaborations: kpiResult.activeCollaborations,
            collaborationSatisfaction: kpiResult.collaborationSatisfaction,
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
  let isMounted = true;
  setLoading(true);

  const fetchData = async () => {   
    try {
      const apiUrl = "/vendor/buyer-engagements";
      const result = await services.get(apiUrl);

      if (isMounted) {
        let dataArray = [];
        
        if (Array.isArray(result)) {
          dataArray = result;
        } else if (result?.data && Array.isArray(result.data)) {
          dataArray = result.data;
        } else if (result?.results && Array.isArray(result.results)) {
          dataArray = result.results;
        } else {
          throw new Error(
            result?.message || 
            "API response doesn't contain valid array data"
          );
        }

        const mapped = dataArray.map((item) => ({
          id: item.id || item._id || Math.random().toString(36).substr(2, 9),
          full_name: item.fullName || item.full_name || item.name || "N/A",
          interested_property: item.property || item.interested_property || item.title || "N/A",
          location: item.location || item.city || item.area || "N/A",
          property_type: item.type || item.property_type || item.category || "N/A",
          price: item.price ? `${item.price}` : "N/A",
        }));

        setFilteredData(mapped);
      }
    } catch (error) {
      if (isMounted) {
        console.error("Data Fetch Error:", error);
        setNotificationData({
          title: "Data Error",
          description: error.message || "Failed to process data",
          color: "border-red-400",
          iconType: "danger",
        });
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3500);
      }
    } finally {
      if (isMounted) setLoading(false);
    }
  };
  fetchData();
  
  return () => { isMounted = false; };
}, []);

  const dashboardData = [
    {
      heading: "Active Collaborations",
     value: kpiData.activeCollaborations.value.toString(),
      percentage: `${kpiData.activeCollaborations.change > 0 ? "+" : ""}${kpiData.activeCollaborations.change}%`,
      iconComponent: HiUserGroup,
      bgImage: "/images/bg-card-1.svg",
      bgOverlayColor: "linear-gradient(220deg, #306FEA, #30BDEA)",
    },
    {
      heading: "Collaboration Satisfaction",
        value: kpiData.collaborationSatisfaction.value.toString(),
      percentage: `${kpiData.collaborationSatisfaction.change > 0 ? "+" : ""}${kpiData.collaborationSatisfaction.change}%`,
      iconComponent: HiHeart,
      bgImage: "/images/bg-card-2.svg",
      bgOverlayColor: "linear-gradient(220deg, #DB3300, #F27160)",
    },
  ];



  const tableHeaders = [
    "Full Name",
    "Interested Property",
    "Location",
    "Property Type",
    "Price",
  ];


  const headerKeyMap = {
    "Full Name": "full_name",
    "Interested Property": "interested_property",
    Location: "location",
    "Property Type": "property_type",
    Price: "price",
  };

  const sortableHeaders = ["Full Name", "Location", "Price"];
  const handleViewDetails = (userId) => {
    const user = userData.find((user) => user._id === userId);
    if (user) {
      redirectToProfile("agent", user._id);
    }
  };

  const customRenderers = {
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

  const hasRecords = filteredData.length > 0;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {kpiLoading
          ? [0, 1].map((i) => (
              <div key={i} className="h-[120px] bg-slate-100 rounded-xl animate-pulse" />
            ))
          :
        dashboardData.map((data, index) => (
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
      {hasRecords ? (
        <div className="w-full flex flex-col gap-5 bg-white rounded-lg shadow p-5">
          <h6 className={`${styles.heading6} text-gray`}>
            Buyer-Property Engagements
          </h6>
          {loading ? (
            <LoadingComponent />
          ) : (
            <div className="overflow-x-auto pb-4">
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
      ) : (
        <p className="text-center text-gray-500 mt-6">No records available</p>
      )}
    </>
  );
}
