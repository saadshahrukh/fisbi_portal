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

const Certifications = ({ userData = {}, onChange, isEditable }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState(
    (userData.certification_information || []).map((file) => ({
      name: file.filename || file.name,
      category: file.category || "Uncategorized",
      status: file.status || "Not Verified",
      uploadDate: new Date(file.uploadDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy || "Unknown",
    }))
  );

  const [fileObjects, setFileObjects] = useState(userData.certifications || []);
  const [dropdownOptions] = useState(["Certificate", "Diploma"]);

  const togglePopup = () => setShowPopup((prev) => !prev);

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    const updatedDocuments = [...uploadedDocuments, ...formattedFiles];
    const updatedFiles = [...fileObjects, ...newFileObjects];

    setUploadedDocuments(updatedDocuments);
    setFileObjects(prev => [...prev, ...newFileObjects]); // newFileObjects must be real Files


    onChange({
      ...userData,
      certifications: updatedFiles,
      certification_information: updatedDocuments,
    });

    console.log("Uploaded Documents Metadata:", formattedFiles);
    console.log("Uploaded File Objects:", newFileObjects);
  };

  const handleDeleteDocument = (index) => {
    const newDocs = uploadedDocuments.filter((_, i) => i !== index);
    const newFiles = fileObjects.filter((_, i) => i !== index);

    setUploadedDocuments(newDocs);
    setFileObjects(newFiles);

    onChange({
      ...userData,
      certifications: newFiles,
      certification_information: newDocs,
    });
  };

  const handleStatusChange = (index, newStatus) => {
    const updatedDocuments = [...uploadedDocuments];
    updatedDocuments[index].status = newStatus;

    setUploadedDocuments(updatedDocuments);
    onChange({ ...userData, certification_information: updatedDocuments });
  };

  const handleApproveDocument = (index) => handleStatusChange(index, "Approved");
  const handleRejectDocument = (index) => handleStatusChange(index, "Rejected");

  const handleCategoryChange = (index, newCategory) => {
    const updatedDocuments = [...uploadedDocuments];
    updatedDocuments[index].category = newCategory;

    setUploadedDocuments(updatedDocuments);
    onChange({ ...userData, certification_information: updatedDocuments });
  };

  const handleDownloadDocument = (index) => {
    const file = fileObjects[index]; // this must be a File or Blob
    if (file instanceof File || file instanceof Blob) {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name || "download";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      console.error("Invalid file object for download", file);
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
          <h5 className={`${styles.heading5} text-gray`}>Certifications</h5>
          <DialogBox iconSize={16} content="Supported file formats include PDF and Docx." />
        </div>
        <button
          onClick={togglePopup}
          disabled={!isEditable}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall} ${!isEditable ? "cursor-not-allowed opacity-50" : ""
            }`}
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
          data={uploadedDocuments}
          actions={tableActions}
          onCategoryChange={handleCategoryChange}
          dropdownOptions={dropdownOptions}
        />
      </div>
    </div>
  );
};

export default Certifications;