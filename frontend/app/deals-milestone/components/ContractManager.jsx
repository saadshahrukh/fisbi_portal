import React, { useState, useEffect } from "react";
import DynamicTabs from "@/app/components/DynamicTab";
import BasicInformation from "./BasicInformation";
import AgentDetail from "./AgentDetail";
import ContractUploader from "./ContractUploader";
import VersionHistory from "./VersionHistory";
import { useSearchParams } from "next/navigation";
import Service from "@/app/lib/services/api.services";
import { decryptData } from "@/app/lib/services/crypto";

export const ContractManager = ({ onContractDataChange }) => {
  const searchParams = useSearchParams();
  const services = new Service();

  const [dealId, setDealId] = useState(null);
  const [stageId, setStageId] = useState("");
  const [contractData, setContractData] = useState(null);
  const [buyerId, setBuyerId] = useState(null);
  const [sellerId, setSellerId] = useState(null);
  const [propertyId, setPropertyId] = useState(null);
  const [uploadData, setUploadData] = useState({});
  const [activeTab, setActiveTab] = useState("Preview");

  const role = decryptData(localStorage.getItem("role")) || "buyer";

  const tabs = ["Preview", "Agent Detail", "Basic Information", "Version History"];

  // define handler BEFORE renderTabContent
  const handleContractChange = (data) => {
    setContractData(data);
  };

  useEffect(() => {
    const fetchDealData = async () => {
      try {
        const id = searchParams.get("id");
        if (id) {
          setDealId(id);
          const result = await services.get(`user/get-specific-deal/${id}`);
          setBuyerId(result.deal?.buyer_id);
          setSellerId(result.deal?.seller_id);
          setStageId(result.stage?._id);
          setPropertyId(result.deal?.property_id);
          setUploadData(result?.stage || {});
        }
      } catch (error) {
        console.error("Error fetching deal data:", error);
      }
    };
    fetchDealData();
  }, [searchParams]);

  // whenever contractData changes, inform parent
  useEffect(() => {
    if (contractData && onContractDataChange) {
      onContractDataChange(contractData);
    }
  }, [contractData, onContractDataChange]);

  function handleTabChange(tab) {
    setActiveTab(tab);
  }

  function renderTabContent() {
    switch (activeTab) {
      case "Basic Information":
        return (
          <BasicInformation
            uploadData={uploadData}
            dealId={dealId}
            propertyId={propertyId}
          />
        );
      case "Agent Detail":
        return <AgentDetail buyerId={buyerId} sellerId={sellerId} />;
      case "Preview":
        return (
          <ContractUploader
            uploadData={uploadData}
            onChange={handleContractChange}
          />
        );
      case "Version History":
        return <VersionHistory />;
      default:
        return null;
    }
  }

  return (
    <div className="flex flex-col max-w-full gap-5">
      <DynamicTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={handleTabChange}
      />
      <div className="w-full bg-white rounded-lg shadow p-5">
        {renderTabContent()}
      </div>
    </div>
  );
};
