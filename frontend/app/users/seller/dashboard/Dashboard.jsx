"use client";

import React, { useState, useEffect } from "react";
import Charts from "@/app/users/seller/components/Charts";
import { DashboardCard } from "@/app/shared/components/Cards";
import { DataTable } from "@/app/components/Tables";
import { HiUserGroup, HiHeart, HiChartBar } from "react-icons/hi";
import Service from "@/app/lib/services/api.services";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from "@/app/lib/utils/NotificationContext";
import { LoadingComponent } from "@/app/components/LoadingBar";

const service = new Service();

export default function Dashboard() {
  const [dashboardCards, setDashboardCards] = useState([]);
  const [interestedRows, setInterestedRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const { showNotificationPopup } = useNotification();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Get seller ID from localStorage
        const sellerId = localStorage.getItem('id');
        if (!sellerId) {
          throw new Error("Seller ID not found in local storage");
        }

        // Fetch card data APIs
        const [favoritesRes, kpisRes] = await Promise.all([
          service.get(`/user/get-seller-favorite-rate?id=${sellerId}`),
          service.get('/user/kpis')
        ]);

        // Create card data from API responses
        const cards = [
          { 
            heading: "Inquiries to Showings", 
            value: (kpisRes.inquiriesToShowings?.value ?? 0).toString(),
    percentage: `${(kpisRes.inquiriesToShowings?.change ?? 0)}%`,
            iconComponent: HiUserGroup, 
            bgImage: "/images/bg-card-1.svg", 
            bgOverlayColor: "linear-gradient(220deg, #306FEA, #30BDEA)" 
          },
          { 
            heading: "Favourite Listing", 
            value: favoritesRes.count?.toString() || "0",
            percentage: `${favoritesRes.percentage?.toString() || "0"}%`,
            iconComponent: HiHeart, 
            bgImage: "/images/bg-card-2.svg", 
            bgOverlayColor: "linear-gradient(220deg, #DB3300, #F27160)" 
          },
          { 
            heading: "Satisfaction Rating", 
            value: kpisRes.satisfactionRating?.value?.toString() || "0",
            percentage: `${kpisRes.satisfactionRating?.change?.toString() || "0"}%`,
            iconComponent: HiChartBar, 
            bgImage: "/images/bg-card-3.svg", 
            bgOverlayColor: "linear-gradient(220deg, #481178, #5B338C)" 
          },
        ];

        setDashboardCards(cards);
        
        // Log the API responses and card data
        console.log("Favorites API Response:", favoritesRes);
        console.log("KPIs API Response:", kpisRes);
        console.log("Dashboard Cards Data:", cards);

        // Fetch interested buyers data
        const interestsRes = await service.get("/user/get-interests");
        let apiData = [];
        
        if (Array.isArray(interestsRes.data)) {
          apiData = interestsRes.data;
        } else if (Array.isArray(interestsRes.data?.data)) {
          apiData = interestsRes.data.data;
        } else if (Array.isArray(interestsRes.data?.result)) {
          apiData = interestsRes.data.result;
        }

        const mapped = apiData.flatMap(item => {
          const { property, interestedBuyers } = item;
          return (interestedBuyers || []).map(buyer => ({
            name: `${buyer.first_name || ""} ${buyer.last_name || ""}`.trim(),
            property: property
              ? `${property.property_name || ""}, ${property.address || ""}`
              : '-',
            email: buyer.email || '-',
            date: property?.create_at
              ? new Date(property.create_at).toLocaleDateString('en-US')
              : '-',
            priceRange: property?.price != null
              ? `$${property.price.toLocaleString()}`
              : '-',
          }));
        });

        setInterestedRows(mapped);

      } catch (err) {
        console.error("API Error:", err);
        showNotificationPopup(
          NotificationHelper.dataFetchError.title,
          err.message || NotificationHelper.dataFetchError.description,
          NotificationHelper.dataFetchError.color,
          NotificationHelper.dataFetchError.iconType
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const headers = [
    "Buyer's Name",
    "Interested Property",
    "Email Address",
    "Date",
    "Price Range",
  ];
  
  const headerKeyMap = {
    "Buyer's Name": "name",
    "Interested Property": "property",
    "Email Address": "email",
    Date: "date",
    "Price Range": "priceRange",
  };
  
  const sortableHeaders = ["Buyer's Name", "Date", "Price Range"];

  if (loading) return <LoadingComponent />;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {dashboardCards.map((card, i) => (
          <DashboardCard 
            key={i}
            heading={card.heading}
            value={card.value}
            percentage={card.percentage}
            iconComponent={card.iconComponent}
            bgImage={card.bgImage}
            bgOverlayColor={card.bgOverlayColor}
          />
        ))}
      </div>

      <Charts />

      <div className="overflow-x-auto mt-6">
        <DataTable
          headers={headers}
          data={interestedRows}
          headerKeyMap={headerKeyMap}
          sortableHeaders={sortableHeaders}
        />
      </div>
    </>
  );
}