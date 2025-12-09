"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import AddProperty from "@/app/users/seller/add-property/AddProperty";

const ClientSideComponent = () => {
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState(null);
  const [propertyID, setPropertyID] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = searchParams.get("id");
    const propertyID = searchParams.get("propertyId");
    if (id) {
      setUserId(id);
      setPropertyID(propertyID)
    } else {
      console.warn("User ID not found in query params");
    }
    setLoading(false);
  }, [searchParams]);

  if (loading) {
    return <LoadingBar />;
  }

  if (!userId) {
    return (
      <div className="flex justify-center items-center h-screen bg-titan-white">
        <p className="text-gray-600 text-lg">
          No user ID found. Please check the URL.
        </p>
      </div>
    );
  }

  return <AddProperty userId={userId} propertyID={propertyID} />;
};

export default ClientSideComponent;
