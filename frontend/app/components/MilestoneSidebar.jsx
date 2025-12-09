import React, { useState, useEffect, useCallback } from "react";
import { RiBuilding2Fill } from "react-icons/ri";
import { IoDocumentText, IoLockClosed, IoClose } from "react-icons/io5";
import { BsCalendar2DateFill } from "react-icons/bs";
import { AttachmentsTable } from "./Tables";
import { PropertyCard } from "@/app/shared/components/PropertyCard";
import styles from "@/app/styles/styles";
import { DynamicInput } from "./DynamicComponents";
import Service from "@/app/lib/services/api.services";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineDownload,
} from "react-icons/ai";
import { UploadAttachmentPopup } from "../shared/components/UploadAttachment";

const services = new Service();

const Sidebar = ({ propertyId, dealID }) => {
  const [openSection, setOpenSection] = useState("");
  const [fileObjects, setFileObjects] = useState([]);
  const [userData, setUserData] = useState({
    due_diligence: "",
    closing_escrow: "",
    loan_contingency: "",
  });
  const [formErrors, setFormErrors] = useState({});
  const [propertyDetails, setPropertyDetails] = useState({});
  const [criticalDates, setCriticalDates] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  

  const togglePopup = () => setShowPopup((prev) => !prev);
  const dropdownOptions = [
    "Proof of Funds",
    "Tax Returns",
    "Personal Financial Statements",
    "Escrow Opening Document",
    "SREO",
    "Commitment Letters",
    "Loan Agreement"
  ];


  const toggleSection = (section) => {
    setOpenSection(openSection === section ? "" : section);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const fetchData = async () => {
    try {
      const [propertyResponse, attachmentsResponse, criticalDatesResponse] =
        await Promise.all([
          services.get(`property/get-specific-property/${propertyId}`),
          services.get(`user/get-deal-attachment?id=${dealID}`),
          services.get(`user/get-critical-dates/${dealID}`),
        ]);

      setPropertyDetails(propertyResponse.property || {});
      setFileObjects(attachmentsResponse.data || []);
      setCriticalDates(criticalDatesResponse.data || []);
    } catch (error) {
      console.error("Error fetching data:", error);
      // Optional: You can show toast or error popup here
    }
  };

  useEffect(() => {
    if (propertyId && dealID) {
      fetchData();
    }
  }, [propertyId, dealID]);


  const handleDownloadDocument = useCallback(
    (index) => {
      const file = fileObjects[index];
      if (file) {
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        console.error("File not found for download");
      }
    },
    [fileObjects]
  );

  const tableHeaders = ["Document Name", "Actions"];
  const tableActions = [
    {
      label: "Delete",
      icon: AiOutlineDelete,
      onClick: handleDownloadDocument,
    },
  ];

  const sidebarItems = [
    { icon: RiBuilding2Fill, section: "property", tooltip: "Property" },
    { icon: IoDocumentText, section: "attachments", tooltip: "Attachments" },
    { icon: BsCalendar2DateFill, section: "dates", tooltip: "Critical Dates" },
  ];

    const [documents, setDocuments] = useState(
      (userData.supporting_documents || []).map((file) => ({
        name: file.filename,
        category: file.category || "Uncategorized",
        status: file.status,
        uploadDate: new Date(file.uploadDate).toLocaleDateString(),
        uploadedBy: file.uploadedBy,
      }))
    );

   const handleFilesUploaded = (filesWithMetadata) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      // category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: new Date(file.uploadedDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy,
      fileUrl: file.fileUrl || "", // Ensure file has a valid URL for download
      attachment : file.type || "pdf",

    }));

    setDocuments((prevDocuments) => [...prevDocuments, ...formattedFiles]);
  };


  return (
    <div className="flex h-screen bg-white rounded-lg sticky top-0">
      <div className="flex flex-row w-full">
        {openSection === "property" && (
          <div className="p-5" style={{ width: "500px", flexShrink: 0 }}>
            <PropertyCard
              propertyName={propertyDetails?.property_name}
              address={propertyDetails?.address}
              imageUrl={propertyDetails?.imageUrl}
              propertyId={propertyDetails?.property_generated_id}
              price={propertyDetails?.price}
              rooms={propertyDetails?.specifications.bedrooms}
              baths={propertyDetails?.specifications.bathrooms}
              squareFeet={propertyDetails?.squareFeet}
              yearBuilt={propertyDetails?.yearBuilt}
              propertyType={propertyDetails?.property_type}
              garage={propertyDetails?.garage}
            />
          </div>
        )}

        {openSection === "attachments" && (
          <div className="p-5" style={{ width: "500px", flexShrink: 0 }}>
            <div className="flex items-center justify-between gap-5">
        <h5 className={`${styles.heading5} text-gray`}>Documents Vault</h5>
        <button
           onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall} !bg-dark-slate-blue-900 text-titan-white `}
        >
          <AiOutlinePlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
      </div>
      {showPopup && (
              <UploadAttachmentPopup
                onClose={togglePopup}
                onFilesUploaded={handleFilesUploaded}
                dropdownOptions={dropdownOptions}
              />
            )}
             <div className="mt-5" >
            <AttachmentsTable
              headers={tableHeaders}
              data={fileObjects?.map((file) => ({ name: file.filename }))}
              actions={tableActions}
            />
            </div>
          </div>
        )}

        {openSection === "dates" && (
          <div className="p-5" style={{ width: "500px", flexShrink: 0 }}>
            <div className="flex flex-col gap-2.5">
              <h6 className={`${styles.heading6}`}>Critical Dates</h6>
              {criticalDates?.map((date) => (
                <DynamicInput
                  key={date.name}
                  label={date.label}
                  type="text"
                  name={date.name}
                  icon={<IoLockClosed />}
                  value={userData[date.name] || ""}
                  onChange={handleInputChange}
                  error={formErrors?.[date.name]}
                  width="w-full"
                  disabled
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div
        className="flex flex-col gap-5 justify-start items-end py-5 px-2 transition-all duration-300"
        style={{ minWidth: "50px" }}
      >
        {openSection && (
          <div
            className="py-5 px-2 cursor-pointer text-gray border-b-2 my-2"
            onClick={() => toggleSection("")}
          >
            <IoClose size={24} />
          </div>
        )}

        {sidebarItems.map(({ icon: Icon, section, tooltip }) => (
          <div
            key={section}
            className="p-2 cursor-pointer rounded-md hover:bg-dark-slate-blue hover:text-white text-gray"
            onClick={() => toggleSection(section)}
            title={tooltip}
          >
            <Icon size={20} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;