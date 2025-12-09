import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  AiOutlineUpload,
  AiOutlineCloudUpload,
  AiOutlineCheckSquare,
  AiOutlineDownload,
  AiOutlineRightSquare,
  AiOutlineArrowRight,
  AiOutlineArrowLeft,
  AiOutlineCheckCircle,
  AiOutlineCloseCircle,
  AiOutlineFileSearch,
} from "react-icons/ai";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";
import { decryptData } from "@/app/lib/services/crypto";

const service = new Service();

const actionMap = {
  Submit: { label: "Submit", icon: AiOutlineCheckSquare, action: "submit" },
  Status: { label: "Status", icon: AiOutlineCloudUpload, action: "status" },
  Upload: { label: "Upload", icon: AiOutlineUpload, action: "upload" },
  Proceed: { label: "Proceed", icon: AiOutlineRightSquare, action: "proceed" },
  Download: { label: "Download", icon: AiOutlineDownload, action: "download" },
  Approve: { label: "Approve", icon: AiOutlineCheckCircle, action: "approve" },
  Reject: { label: "Reject", icon: AiOutlineCloseCircle, action: "reject" },
  "Site Visit Request": {
    label: "Site Visit",
    icon: AiOutlineFileSearch,
    action: "siteVisit",
  },
};

const MilestoneRibbon = ({ handleSave , uploadData , dealstatus }) => {
  const router = useRouter();
  const [apiActions, setApiActions] = useState([]);
  const [status, setStatus] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
   const fetchStatusRibbon = async () => {
  try {
    const role = decryptData(localStorage.getItem("role")) || "buyer";
    const stage =  uploadData?.stage_number || "1";
    
    // Default fallback
    let subStage = uploadData?.status || "initial_Start";

    if (stage == "3") {
      subStage = uploadData?.default_contract === "fsbiContract" ? "default" : "custome";
    }

    if (stage == "4" && uploadData?.status == "waitingForBuyer") {
      const loanAgreementSigned =
        uploadData?.loan_agreement === "true" || uploadData?.loan_agreement === true;

      if (loanAgreementSigned) {
        subStage = role === "buyer" ? "start" : "start"; // concierge gets empty
      } else {
        subStage = role === "buyer" ? "loan_doc" : "null"; //concierge gets empty again
      }
    }

    if (stage == "4" && uploadData?.status == "waitingForConcierge" && role === "concierge") {
      subStage = "start";
    }

     if ( role === "concierge" && stage == "5" && uploadData?.status == "waitingForConcierge") {
       subStage = "waiting" ; 
    }

    

    const response = await service.get(
      `user/get-status-ribbon?role=${role}&type=milestone&stage=${stage}&subStages=${subStage}`
    );

    setStatus(response?.status || "Pending");

    const ribbonActions =
      response?.ribbon?.map((label) => actionMap[label])?.filter(Boolean) || [];
    setApiActions(ribbonActions);

  } catch (error) {
    console.error("Error fetching ribbon data:", error);
  }
};

    fetchStatusRibbon();
  }, [uploadData]);

  const handleAction = (action) => {
    const actionHandlers = {
      upload: handleSave?.handleUpload,
      submit: handleSave?.handleSubmit,
      proceed: handleSave?.handleProceed,
      download: handleSave?.handleDownload,
      status: handleSave?.handleStatus,
      approve: handleSave?.handleApprove,
      reject: handleSave?.handleReject,
      siteVisit: handleSave?.handleSiteVisit,
    };
    actionHandlers[action]?.();
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!dropdownRef.current?.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative bg-white p-5 rounded-lg shadow flex flex-col md:flex-row items-center justify-between w-full">
      {/* Mobile Navigation */}
      <div className="flex items-center w-full justify-between md:hidden">
        <button
          className="text-gray flex items-center"
          onClick={() => router.back()}
          aria-label="Back"
        >
          <AiOutlineArrowLeft />
        </button>
        <button
          className="text-gray flex items-center"
          onClick={() => setShowDropdown(!showDropdown)}
          aria-expanded={showDropdown}
          aria-controls="action-dropdown"
          aria-label="Menu"
        >
          <AiOutlineArrowRight />
        </button>
      </div>

      {/* Dropdown Menu */}
      {showDropdown && (
        <div
          ref={dropdownRef}
          id="action-dropdown"
          className="absolute top-full left-0 mt-2 bg-white shadow-lg rounded-lg z-50 w-full md:hidden"
        >
          <div className="flex flex-col items-start px-2">
            {apiActions.map(({ label, icon: Icon, action }) => (
              <button
                key={label}
                className="w-full flex items-center px-3 py-2 text-gray"
                onClick={() => handleAction(action)}
                aria-label={label}
              >
                <Icon className="mr-2" />
                <span className={styles.labelText}>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Desktop Actions */}
      <div className="hidden md:flex items-center gap-5">
        {apiActions.map(({ label, icon: Icon, action }) => (
          <button
            key={label}
            className="flex items-center text-gray space-x-2"
            onClick={() => handleAction(action)}
            aria-label={label}
          >
            <Icon />
            <span className={styles.labelText}>{label}</span>
          </button>
        ))}
      </div>

      {/* Status Display */}
      <div className="flex items-center justify-end mt-4 md:mt-0 md:ml-auto">
  <div className="flex items-center gap-2 border rounded-xl px-4 py-2 shadow-sm bg-white">
    <span className="text-gray-600 font-medium">Status:</span>

    <span
      className={`flex items-center gap-2 font-semibold ${
        status === true
          ? "text-green-600"
          : status === false
          ? "text-red-600"
          : "text-yellow-600"
      }`}
    >
      <span
        className={`w-3 h-3 rounded-full ${
          status === true
            ? "bg-green-500"
            : status === false
            ? "bg-red-500"
            : "bg-yellow-500"
        }`}
      ></span>

      {status === true
        ? "Active"
        : status === false
        ? "Inactive"
        : "Pending"}
    </span>
  </div>
</div>

    </div>
  );
};

export default MilestoneRibbon;
