import React, { useState, useEffect } from "react";
import DynamicTabs from "@/app/components/DynamicTab";
import BasicInformation from "@/app/deals-milestone/components/BasicInformation";
import SupportingDocuments from "@/app/deals-milestone/components/SupportingDocuments";
import AgentDetail from "@/app/deals-milestone/components/AgentDetail";
import VersionHistory from "@/app/deals-milestone/components/VersionHistory";
import { MasterComponentLoan } from "@/app/deals-milestone/components/master-components/MasterComponentLoan";
import MasterComponentNoLoan from "@/app/deals-milestone/components/master-components/MasterComponentNoLoan";
import NotificationHelper from "@/app/lib/utils/notifications"; //for notifications
import { useNotification } from "@/app/lib/utils/NotificationContext";
import MilestoneRibbon from "@/app/shared/components/MilestoneRibbon";
import AgentBuyer from "@/app/shared/components/AgentBuyer";
import MilestoneSidebar from "@/app/components/MilestoneSidebar";
import { useSearchParams } from "next/navigation";
import { Chat } from "@/app/deals-milestone/components/ChatUI";
import Service from "@/app/lib/services/api.services";
import {
  MilestonesList,
  MilestoneContainer,
} from "@/app/deals-milestone/components/MilestoneList";
import { ContractManager } from "@/app/deals-milestone/components/ContractManager";
import Preview from "@/app/deals-milestone/components/Preview";
import { RateUs } from "@/app/deals-milestone/components/RateUs";

import {
  TermsSubmittedAgent,
  PleaseWaitForBuyerSign,
  ContractFailed,
  ContractExecutionDoc,
  TermsExpirationPeriodBuyer,
  NegotiationInProgress,
  AccessRestricted,
  WaitingLoanProcess,
} from "@/app/deals-milestone/components/Dailog";

import { BaseInfo } from "@/app/deals-milestone/components/DealsInfo";
import { decryptData } from "@/app/lib/services/crypto";
import SignaturePreview from "@/app/deals-milestone/components/Preview";

export const DealMilestone = (dealID) => {
  const searchParams = useSearchParams();
  const services = new Service();
  const { showNotificationPopup } = useNotification();
  const [loanStatus, setLoanStatus] = useState("");
  const [showNotification, setShowNotification] = useState(false);
  const [dealStatus, setDealStatus] = useState("Pending"); // overall deal status for status ribbon
  const [allContractData, setAllContractData] = useState({}); //stores file and contract info
  const [dealId, setDealId] = useState(dealID);
  const [stageId, setStageId] = useState("");
  const [buyerId, setBuyerId] = useState(null);
  const [sellerId, setSellerId] = useState(null);
  const [contractName, setContractName] = useState("");
  const [propertyId, setPropertyId] = useState(null);
  const [state, setState] = useState({
    currentStep: 1,
    activeTab: "Basic Information",
  });
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [uploadData, setUploadData] = useState({});
  const [showPopup, setShowPopup] = useState(false);
  const [closingDate, setClosingDate] = useState("");
  const [restrictedComponent, setRestrictedComponent] = useState(null);
  const [stageComponent, setStageComponent] = useState(null);

  const role = decryptData(localStorage.getItem("role")) || "buyer";

  const tabs = [
    "Basic Information",
    "Supporting Documents",
    "Agent Detail",
    "Preview",
    "Version History",
  ];

  const handleContractData = (data) => {
    setAllContractData((prev) => ({
      ...prev,
      contractData: data,
    }));
  };

  // const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
  function isDateValid(inputDate) {
    const givenDate = new Date(inputDate);
    const today = new Date();

    givenDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    return givenDate >= today;
  }
  const fetchDealData = async () => {
    try {
      const id = searchParams.get("id");
      if (!id) return;

      setDealId(id);
      const result = await services.get(`user/get-specific-deal/${id}`);

      setBuyerId(result.deal?.buyer_id);
      setSellerId(result.deal?.seller_id);
      setPropertyId(result.deal?.property_id);
      setStageId(result.stage?._id);
      setDealStatus(result?.status);
      setContractName(result.stage?.default_contract || "N/A");

      if (result?.stage) {
        setUploadData(result.stage);
        setState({
          currentStep: result.stage.stage_number,
          ...result.stage,
        });
      }

      // visibility check
      if (
        !(
          result?.stage?.visible_to.includes(role) ||
          result?.stage?.visible_to.includes("everyone")
        )
      ) {
        if (

          result?.stage?.stage_number == "4" &&
          result?.stage?.status === "waitingForConcierge" || "waitingForBuyer" &&
          role === "seller"
        ) {
          setRestrictedComponent(<WaitingLoanProcess />);
        } else {
          setRestrictedComponent(<AccessRestricted />);
          return;
         
        }

      }

      // stage 3 logic
      if (result?.stage.stage_number === 3) {
        const criticalDates = await services.get(
          `user/get-critical-dates/${id}`
        );

        if (!criticalDates?.status) return;
        if (!isDateValid(criticalDates?.data?.closing_period)) {
          setRestrictedComponent(<ContractFailed />);
          return;
        }

        setClosingDate(criticalDates?.data?.closing_period);
        if (
          role === "concierge" &&
          result?.stage.status === "waitingForConcierge"
        ) {
          setStageComponent(
            <ContractManager onContractDataChange={handleContractData} />
          );
        } else if (
          role === "seller" &&
          result?.stage.status === "waitingForSellerSignature"
        ) {
          setStageComponent(<ContractExecutionDoc />);
        } else if (
          role === "buyer" &&
          result?.stage.status === "waitingForBuyerSignature"
        ) {
          setStageComponent(<ContractExecutionDoc />);
        } else {
          setStageComponent(<TermsSubmittedAgent />);
        }
      }
    } catch (error) {
      console.error("Error fetching deal data:", error);
    }
  };

  useEffect(() => {
    fetchDealData();
  }, []);

useEffect(() => {
  const fetchLoanData = async () => {
    try {
      const id = searchParams.get("id");
      if (!id) return;

      const response = await services.get(`/concierge/get-deal-step?dealId=${id}`);
      if (response?.status) {
        console.log("Loan API Response:", response);
        setLoanStatus(response?.loan_period || "unknown");
      } else {
        console.warn("Loan API failed:", response);
      }
    } catch (error) {
      console.error("Error fetching loan data:", error);
    }
  };

  if (state.currentStep === 1) {
    fetchLoanData();
  }
}, [state.currentStep]); // <--- run whenever currentStep changes


  function handleInputChange(updatedData) {
    setState((prevState) => ({ ...prevState, userData: updatedData }));
  }

  function handleTabChange(tab) {
    setState((prevState) => ({ ...prevState, activeTab: tab }));
  }

async function handleSubmit() {
  try {
    // Ensure stageId exists
    if (!state?.userData?.stageId && stageId) {
      setState((prev) => ({
        ...prev,
        userData: {
          ...(prev?.userData || {}),
          stageId,
        },
      }));
      state.userData.stageId = stageId;
    }

    console.log("Form Submitted:", state);

  
    if (
      role === "buyer" &&
      uploadData?.stage_number === 4 &&
      uploadData?.status === "waitingForBuyer" && uploadData?.loan_agreement ==="false"
    ) {
      try {
        const formData = new FormData();
        const info = {
          category: customCategory || "loan_document",
          status: "Active",
          uploadDate: new Date(),
          uploadedBy: localStorage.getItem("username"),
          allow_to: "anyone",
        };

        formData.append("attachment", file, file.name);
        formData.append("attachment_information[0]", JSON.stringify(info));

        const result = await services.post(
          `user/upload-deal-attachment/${dealId}`,
          formData,
          { headers: { "Content-Type": "multipart/form-data" } }
        );

        showNotificationPopup(
          NotificationHelper.documentUpload.title,
          NotificationHelper.documentUpload.description,
          NotificationHelper.documentUpload.color,
          NotificationHelper.documentUpload.iconType
        );

        console.log("Uploaded:", result);
      } catch (err) {
        console.error(err);
        showNotificationPopup(
          NotificationHelper.documentUploadError.title,
          NotificationHelper.documentUploadError.description,
          NotificationHelper.documentUploadError.iconType,
          NotificationHelper.documentUploadError.color
        );
      }
    }

  let response = null;
    if (role === "buyer") {
      response =  await services.post(
        `user/update-deal/${dealId}/stages/approved`,
        state.userData
      );
    } else if (role === "seller") {
      if (!stageId) throw new Error("Stage ID is missing.");
       response = await services.post(
        `user/stages/${stageId}/seller-action/approved`,
        state.userData
      );
    } else if (role === "concierge") {
      if (!stageId) throw new Error("Stage ID is missing.");
      response = await services.post(
        `user/stages/${stageId}/seller-action/approve`,
        state.userData
      );
    } 
     if (response?.status) {
      console.log("Stage update successful. Fetching new data...");
      await new Promise((resolve) => setTimeout(resolve, 500)); // tiny delay for backend sync
      await fetchDealData();
    } else {
      console.warn("handleSubmit failed to update backend", response);
    }

  } catch (error) {
    console.error("Error in handleSubmit:", error);
  }
}


  // [global] for uploading attachment
  const handleUpload = async (file , customCategory) => {
    try {
      if (!file) {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "*/*";

        file = await new Promise((resolve) => {
          input.onchange = (event) => {
            const selectedFile = event.target.files[0];
            resolve(selectedFile);
          };
          input.click();
        });

        if (!file) {
          console.log("No file selected.");
          return;
        }
      }

      const formData = new FormData();
      const info = {
        category: customCategory || "FSBi_contract",
        status: "Active",
        uploadDate: new Date(),
        uploadedBy: localStorage.getItem("username"),
        allow_to: "anyone",
      };

      formData.append("attachment", file, file.name);
      formData.append("attachment_information[0]", JSON.stringify(info));

      const result = await services.post(
        `user/upload-deal-attachment/${dealId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      showNotificationPopup(
        NotificationHelper.documentUpload.title,
        NotificationHelper.documentUpload.description,
        NotificationHelper.documentUpload.color,
        NotificationHelper.documentUpload.iconType
      );
      console.log("Uploaded:", result);

      return result;
    } catch (err) {
      console.error(err);
      showNotificationPopup(
        NotificationHelper.documentUploadError.title,
        NotificationHelper.documentUploadError.description,
        NotificationHelper.documentUploadError.iconType,
        NotificationHelper.documentUploadError.color
      );
      return { status: 500 };
    }
  };

  async function handleProceed() {
    try {
      if (role === "concierge") {
        await handleApprove();
      } else {
        const response = await handleSubmit();
        if (!response || !response.status) {
          console.warn("handleSubmit failed ");
          return;
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 500));

      await fetchDealData();
      console.log("Proceed completed successfully:", state.userData);
    } catch (error) {
      console.error("Error in handleProceed:", error);
    }
  }

  //for downloading pdf files
  const handleDownloadPDF = async () => {
    try {
      if (contractName == "fsbiContract") {
        const response = await services.get("/user/get-deal-template/LOI");
        if (response?.status && response?.document?.attachment) {
          const { data, contentType, filename } = response.document.attachment;
          const blob = new Blob([new Uint8Array(data.data)], {
            type: contentType,
          });
          const file = new File([blob], filename, { type: blob.type });
          const urlBlob = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = urlBlob;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          a.remove();
          window.URL.revokeObjectURL(urlBlob);
        }
      } else {
        const type = "FSBi_contract";
        const url = `user/get-deal-attachment?id=${dealId}&type=${type}`;
        const res = await services.get(url);

        if (!res?.status || !res?.attachment?.length) {
          throw new Error("No attachments found");
        }

        const latestAttachment = res.attachment[res.attachment.length - 1];
        const fileName = latestAttachment.filename || "contract.pdf";

        const uint8Array = new Uint8Array(latestAttachment.data.data);
        const blob = new Blob([uint8Array], {
          type: latestAttachment.contentType || "application/pdf",
        });

        const urlBlob = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = urlBlob;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(urlBlob);

        console.log(" PDF downloaded successfully:", fileName);
      }
    } catch (err) {
      console.error(" Error downloading PDF:", err);
    }
  };
  function handleDownload() {
    handleDownloadPDF();
    console.log("Form Submitted:", state.userData);
  }
  function handleStatus() {
    console.log("Form Submitted:", state.userData);
  }
  async function handleApprove() {
    console.log("Form approved:", allContractData);
    try {
      if (!stageId) {
        throw new Error("Stage ID not found.");
      }

      if (role == "concierge") {
        let sendBody = {};
        if (allContractData?.contractData?.contractType == "customContract") {
          if (!allContractData?.contractData?.uploadedFile) {
            throw new Error("No File Uploaded");
          }
          const formData = new FormData();

          const files = [allContractData.contractData.uploadedFile.file]; // array of files
          const infoList = [
            {
              category: "FSBi_contract",
              status: "Active",
              uploadDate: new Date(),
              uploadedBy: localStorage.getItem("username"),
              allow_to: "anyone",
            },
          ];

          files.forEach((file, i) => {
            formData.append("attachment", file, file.name || `file_${i}`);
            formData.append(
              `attachment_information[${i}]`,
              JSON.stringify(infoList[i])
            );
          });

          const result = await services.post(
            `user/upload-deal-attachment/${dealID?.dealID}`,
            formData,
            {
              headers: { "Content-Type": "multipart/form-data" },
            }
          );
          console.log(result);
          if (!result?.status) {
            throw new Error(result?.message);
          }
        }
        sendBody.default_contract =
          allContractData.contractData?.contractType || "fsbiContract";

        const result = await services.post(
          `concierge/stages/${stageId}/concierge-action/approved`,
          sendBody,
        );
        if (result.status) {
          console.log("request approved");
        } else {
          throw new Error(
            result?.message || "Something went wrong while rejecting request."
          );
        }
      }
      if (role == "seller") {
        const result = await services.post(
          `user/stages/${stageId}/seller-action/approved`,
          state.userData
        );
        if (result.status) {
          console.log("request approved");
        } else {
          throw new Error(
            result?.message || "Something went wrong while rejecting request."
          );
        }
      }
      if (role == "agent") {
        if (!stageId) {
          throw new Error("Stage ID is missing.");
        }
        const resposne = await services.post(
          `agent/stages/${stageId}/approve`,
          state.userData
        );
        if (!resposne.status) {
          throw new Error(resposne.message);
        }
      }
    } catch (error) {}
  }
  function handleReject() {
    console.log("Form reject:");
    if (role == "concirege") {
    }
  }

  const buttonActions = {
    handleUpload,
    handleSubmit,
    handleProceed,
    handleDownload,
    handleStatus,
    handleApprove,
    handleReject,
    handleDownloadPDF,
  };

  // Example: Determine the next step based on "terms"
  const terms = loanStatus;

  function renderTabContent() {
    const { activeTab, formErrors } = state;
    switch (activeTab) {
      case "Basic Information":
        return (
          <BasicInformation
            uploadData={uploadData}
            onChange={handleInputChange}
            formErrors={formErrors}
            dealId={dealId}
            propertyId={propertyId}
          />
        );
      case "Supporting Documents":
        return (
          <SupportingDocuments
            dealID={dealId}
            onChange={handleInputChange}
            formErrors={formErrors}
          />
        );
      case "Agent Detail":
        return (
          <AgentDetail
            userData={state.userData}
            buyerId={buyerId}
            sellerId={sellerId}
            onChange={handleInputChange}
          />
        );
      case "Preview":
        return <Preview uploadData={uploadData} />;
      case "Version History":
        return <VersionHistory />;
      default:
        return null;
    }
  }
  // Main Render
  return (
    <div className="flex flex-col w-full max-w-full overflow-x-hidden gap-5">
      <div className="flex flex-row  min-w-0 max-w-full w-full gap-5 overflow-x-hidden flex-wrap md:flex-nowrap">
        <div className=" min-w-0 w-full flex flex-col gap-5">
          <MilestoneContainer
            milestones={MilestonesList}
            currentStep={state.currentStep}
            terms={terms}
          />

          <MilestoneRibbon
            handleSave={buttonActions}
            uploadData={uploadData}
            dealStatus={dealStatus}
          />

          {restrictedComponent ? (
            restrictedComponent
          ) : (
            <div className="flex flex-col w-full gap-5">
              {state.currentStep === 1 ? (
                <>
                  <DynamicTabs
                    tabs={tabs}
                    activeTab={state.activeTab}
                    onTabChange={handleTabChange}
                  />
                  <div className="w-full bg-white rounded-lg shadow p-5">
                    {renderTabContent()}
                  </div>
                </>
              ) : state.currentStep === 2 ? (
                <>
                  {["seller", "buyer"].includes(role) ? ( //!= "buyer" && role != "seller"
                    <NegotiationInProgress />
                  ) : (
                    <Chat chatRoomId={dealID} />
                  )}
                </>
              ) : state.currentStep === 3 ? (
                <>
                  <AgentBuyer dealId={dealID} />
                  <>
                    <RateUs
                      isVisible={showPopup}
                      onClose={() => setShowPopup(false)}
                    />
                    {["seller", "buyer"].includes(role) &&
                    closingDate &&
                    ((state.status === "waitingForBuyerSignature" &&
                      role === "buyer") ||
                      (state.status === "waitingForSellerSignature" &&
                        role === "seller") ||
                      state.status === "waitingForBothSide") ? (
                      state.status === "waitingForBothSide" ? (
                        role === "buyer" ? (
                          contractName === "fsbiContract" ? (
                            <SignaturePreview
                              uploadData={uploadData}
                              userData={state.userData}
                              onChange={(updatedData) =>
                                setState((prevState) => ({
                                  ...prevState,
                                  userData: updatedData,
                                }))
                              }
                            />
                          ) : (
                            <TermsExpirationPeriodBuyer
                              targetDate={closingDate}
                              onDownload={buttonActions.handleDownloadPDF}
                              onUpload={handleUpload}
                            />
                          )
                        ) : (
                          // Wating of seller for buyer signature
                          <PleaseWaitForBuyerSign />
                        )
                      ) : contractName === "fsbiContract" ? (
                        <SignaturePreview
                          uploadData={uploadData}
                          userData={state.userData}
                          onChange={(updatedData) =>
                            setState((prevState) => ({
                              ...prevState,
                              userData: updatedData,
                            }))
                          }
                        />
                      ) : (
                        <TermsExpirationPeriodBuyer
                          targetDate={closingDate}
                          onDownload={buttonActions.handleDownloadPDF}
                          onUpload={handleUpload}
                        />
                      )
                    ) : (
                      stageComponent
                    )}

                    {/* {['seller', 'buyer'].includes(role) ? <ContractExecutionDoc /> : ""} */}
                    {/* <ChangesForward /> should be in stage one*/}
                  </>
                </>
              ) : [4, 5, 6].includes(state.currentStep) ? (
                terms === "true" ? (
                  <MasterComponentLoan
                    state={state}
                    uploadData={uploadData}
                    buttonActions={buttonActions}
                    dealId={dealID}
                    
                  />
                ) : terms === "false"  (
                  <MasterComponentNoLoan
                    state={state}
                    uploadData={uploadData}
                    buttonActions={buttonActions}
                  />
                )
              ) : null}
            </div>
          )}
        </div>

        <MilestoneSidebar propertyId={propertyId} dealID={dealId} />
      </div>
    </div>
  );
};
