import React, { useState } from "react";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineDownload,
} from "react-icons/ai";
import styles from "@/app/styles/styles";
import { AttachmentsTable } from "@/app/components/Tables";

// Document Upload Section
const DocumentUploadSection = ({
  title,
  dropdownOptions,
  documents,
  setDocuments,
}) => {
  const [showPopup, setShowPopup] = useState(false);

  const togglePopup = () => setShowPopup((prev) => !prev);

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

  const handleDeleteDocument = (index) => {
    setDocuments((prevDocuments) =>
      prevDocuments.filter((_, i) => i !== index)
    );
  };

  const handleDownloadDocument = (index) => {
    const file = documents[index];
    if (file?.fileUrl) {
      const link = document.createElement("a");
      link.href = file.fileUrl;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      console.error("File URL is missing, cannot download.");
    }
  };

  return (
    <div className="flex flex-col bg-white rounded-lg shadow p-10 gap-5">
      <div className="flex items-center justify-between gap-5">
        <h5 className={`${styles.heading5} text-gray`}>{title}</h5>
        <button
          onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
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

      <DocumentTable
        documents={documents}
        handleDelete={handleDeleteDocument}
        handleDownload={handleDownloadDocument}
      />
    </div>
  );
};

// Document Table Component
const DocumentTable = ({ documents, handleDelete, handleDownload }) => {
  const tableHeaders = [
    "Title",   
    "Status",
    "Uploaded Date",
    "Uploaded By",
    "Attachment Type",
    "Actions",
  ];

  return (
    <div className="overflow-x-auto">
      {Array.isArray(documents) && (
        <AttachmentsTable
          headers={tableHeaders}
          data={documents.map(({ fileUrl, ...rest }) => rest)}          actions={[
            {
              label: "Delete",
              icon: AiOutlineDelete ,
              onClick: (index) => handleDelete(index),
            },
            {
              label: "Download",
              icon: AiOutlineDownload ,
              onClick: (index) => handleDownload(index),
            },
          ]}
        />
      )}
    </div>
  );
};

export default DocumentUploadSection;
