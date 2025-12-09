// ClientSideComponent.js

"use client";

import { useSearchParams } from "next/navigation";
import { useState, useEffect } from "react";
import { LoadingBar } from "@/app/components/LoadingBar";
import { DealMilestone } from "@/app/deals-milestone/components/DealMilestone";

const ClientSideComponent = () => {
  const searchParams = useSearchParams();
  const [userId, setUserId] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const id = searchParams.get("id");
    if (id) {
      setUserId(id);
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

  return <DealMilestone dealID={userId} />;
};

export default ClientSideComponent;
