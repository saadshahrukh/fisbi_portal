import React, { useState, useEffect, Suspense, lazy } from "react";
import Charts from "./Charts";
import { DashboardCard } from "@/app/shared/components/Cards";
import { HiUserGroup } from "react-icons/hi";
import { PiSmileyFill } from "react-icons/pi";
import { IoTimerSharp } from "react-icons/io5";
import DynamicTabs from "@/app/components/DynamicTab";
import Service from "@/app/lib/services/api.services";

const SellerInquiries = lazy(() => import("./SellerInquiries"));
const ApprovalRequests = lazy(() => import("./ApprovalRequests"));
const PendingProperties = lazy(() => import("./PendingProperties"));
const SiteVisits = lazy(() => import("./SiteVisits"));

export default function Dashboard(userId) {
  const [activeTab, setActiveTab] = useState("Basic Information");
  const [dashboardData, setDashboardData] = useState([
    {
      heading: "Active Closing Processes",
      value: "-",
      percentage: "",
      iconComponent: HiUserGroup,
      bgImage: "/images/bg-card-1.svg",
      bgOverlayColor: "linear-gradient(220deg, #306FEA, #30BDEA)",
    },
    {
      heading: "Seller Action Overdue",
      value: "-",
      percentage: "",
      iconComponent: IoTimerSharp,
      bgImage: "/images/bg-card-2.svg",
      bgOverlayColor: "linear-gradient(220deg, #DB3300, #F27160)",
    },
    {
      heading: "Seller Satisfaction Rating",
      value: "-",
      percentage: "",
      iconComponent: PiSmileyFill,
      bgImage: "/images/bg-card-3.svg",
      bgOverlayColor: "linear-gradient(220deg, #481178, #5B338C)",
    },
  ]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const fetchKPIs = async () => {
    setLoading(true);
    try {
      const services = new Service();
      
      const result = await services.get("concierge/kpis");

      if (result) {
        setDashboardData([
          {
            heading: "Active Closing Processes",
            value: result.activeClosingProcesses?.value ?? "-",
            percentage:
              result.activeClosingProcesses?.change !== undefined
                ? `${result.activeClosingProcesses.change > 0 ? "+" : ""}${result.activeClosingProcesses.change}%`
                : "",
            iconComponent: HiUserGroup,
            bgImage: "/images/bg-card-1.svg",
            bgOverlayColor: "linear-gradient(220deg, #306FEA, #30BDEA)",
          },
          {
            heading: "Seller Action Overdue",
            value: result.sellerActionOverdue?.value ?? "-",
            percentage:
              result.sellerActionOverdue?.change !== undefined
                ? `${result.sellerActionOverdue.change > 0 ? "+" : ""}${result.sellerActionOverdue.change}%`
                : "",
            iconComponent: IoTimerSharp,
            bgImage: "/images/bg-card-2.svg",
            bgOverlayColor: "linear-gradient(220deg, #DB3300, #F27160)",
          },
          {
            heading: "Seller Satisfaction Rating",
            value: result.sellerSatisfaction?.value ?? "-",
            percentage:
              result.sellerSatisfaction?.change !== undefined
                ? `${result.sellerSatisfaction.change > 0 ? "+" : ""}${result.sellerSatisfaction.change}%`
                : "",
            iconComponent: PiSmileyFill,
            bgImage: "/images/bg-card-3.svg",
            bgOverlayColor: "linear-gradient(220deg, #481178, #5B338C)",
          },
        ]);
      } else {
        throw new Error(result?.message || "Unable to load KPIs at the moment.");
      }
    } catch (error) {
      console.error("Error fetching KPIs:", error);
    } finally {
      setLoading(false);
    }
  };

  fetchKPIs();
}, []);


  const tabs = [
    "Seller Inquiries",
    "Approval Requests",
    "Pending Properties",
    "Site Visits",
  ];

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dashboardData.map((data, index) => (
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
      <DynamicTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="w-full bg-white rounded-lg shadow p-5">
        <Suspense fallback={<div>Loading...</div>}>
          {activeTab === "Seller Inquiries" && (
            <SellerInquiries userId={userId} />
          )}
          {activeTab === "Approval Requests" && (
            <ApprovalRequests userId={userId} />
          )}
          {activeTab === "Pending Properties" && (
            <PendingProperties userId={userId} />
          )}
          {activeTab === "Site Visits" && <SiteVisits userId={userId} />}
        </Suspense>
      </div>
    </>
  );
}
