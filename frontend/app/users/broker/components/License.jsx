import React, { useState } from "react";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineDownload,
} from "react-icons/ai";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { DialogBox } from "@/app/shared/components/Popups";
import { AttachmentsTable } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

const License = ({ userData = {}, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [fileObjects, setFileObjects] = useState(userData.license || []);
  const [dropdownOptions] = useState([
    "Broker License",
    "Real Estate License",
    "Property Manager License",
  ]);

  const togglePopup = () => setShowPopup((prev) => !prev);

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    const updatedDocuments = [
      ...(userData.license_information || []),
      ...formattedFiles,
    ];

    onChange({
      ...userData,
      license: [...fileObjects, ...newFileObjects],
      license_information: updatedDocuments,
    });

    setFileObjects((prev) => [...prev, ...newFileObjects]);

    console.log("Uploaded Documents Metadata:", formattedFiles);
    console.log("Uploaded File Objects:", newFileObjects);
  };

  const handleDeleteDocument = (index) => {
    const updatedDocuments = (userData.license_information || []).filter(
      (_, i) => i !== index
    );
    const updatedFileObjects = fileObjects.filter((_, i) => i !== index);

    onChange({
      ...userData,
      license: updatedFileObjects,
      license_information: updatedDocuments,
    });

    setFileObjects(updatedFileObjects);
  };

  const handleApproveDocument = (index) =>
    handleStatusChange(index, "Approved");
  const handleRejectDocument = (index) => handleStatusChange(index, "Rejected");

  const handleStatusChange = (index, newStatus) => {
    const updatedDocuments = (userData.license_information || []).map(
      (doc, i) => (i === index ? { ...doc, status: newStatus } : doc)
    );

    onChange({ ...userData, license_information: updatedDocuments });
  };

  const handleCategoryChange = (index, newCategory) => {
    const updatedDocuments = (userData.license_information || []).map(
      (doc, i) => (i === index ? { ...doc, category: newCategory } : doc)
    );

    onChange({ ...userData, license_information: updatedDocuments });
  };

  const handleDownloadDocument = (index) => {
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
  };

  const tableHeaders = [
    "Title",
    "Attachment Type",
    "Status",
    "Uploaded Date",
    "Uploaded By",
    "Actions",
  ];

  const tableActions = [
    {
      label: "Approve",
      icon: AiOutlineCheck,
      onClick: handleApproveDocument,
    },
    {
      label: "Reject",
      icon: AiOutlineClose,
      onClick: handleRejectDocument,
    },
    {
      label: "Delete",
      icon: AiOutlineDelete,
      onClick: handleDeleteDocument,
    },
    {
      label: "Download",
      icon: AiOutlineDownload,
      onClick: handleDownloadDocument,
    },
  ];

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <h5 className={`${styles.heading5} text-gray`}>Licensure</h5>
          <DialogBox
            iconSize={16}
            content="Supported file formats include PDF and Docx."
          />
        </div>
        <button
          onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
        >
          <AiOutlinePlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
        {showPopup && (
          <UploadAttachmentPopup
            onClose={togglePopup}
            onFilesUploaded={handleFilesUploaded}
            dropdownOptions={dropdownOptions}
          />
        )}
      </div>

      <div className="overflow-x-auto">
        <AttachmentsTable
          headers={tableHeaders}
          data={userData.license_information || []}
          actions={tableActions.map((action) => ({
            ...action,
            onClick: (index) => action.onClick(index),
          }))}
          onCategoryChange={handleCategoryChange}
          dropdownOptions={dropdownOptions}
        />
      </div>
    </div>
  );
};

export default License;
