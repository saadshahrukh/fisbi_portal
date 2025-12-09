import React, { useState } from "react";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheck,
  AiOutlineClose,
} from "react-icons/ai";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { AttachmentsTable } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

const SiteInformation = ({ formData, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState(
    formData.site_plan_information_details || []
  );
  const [fileObjects, setFileObjects] = useState(
    formData.site_plan_information || []
  );
  const [dropdownOptions] = useState(["Property Survey", "Unit Mix Data"]);

  const togglePopup = () => {
    setShowPopup((prev) => !prev);
  };

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    setUploadedDocuments((prev) => {
      const updatedDocuments = [...prev, ...formattedFiles];
      onChange({
        ...formData,
        site_plan_information: [...fileObjects, ...newFileObjects],
        site_plan_information_details: updatedDocuments,
      });
      return updatedDocuments;
    });

    setFileObjects((prev) => [...prev, ...newFileObjects]);

    console.log("Uploaded Documents Metadata:", formattedFiles);
    console.log("Uploaded File Objects:", newFileObjects);
  };

  const handleDeleteDocument = (index) => {
    setUploadedDocuments((prevDocuments) =>
      prevDocuments.filter((_, i) => i !== index)
    );
    setFileObjects((prevFileObjects) =>
      prevFileObjects.filter((_, i) => i !== index)
    );

    onChange((prev) => ({
      ...prev,
      site_plan_information: fileObjects.filter((_, i) => i !== index),
      site_plan_information_details: uploadedDocuments.filter(
        (_, i) => i !== index
      ),
    }));
  };

  const handleApproveDocument = (index) => {
    handleStatusChange(index, "Approved");
  };

  const handleRejectDocument = (index) => {
    handleStatusChange(index, "Rejected");
  };

  const handleStatusChange = (index, newStatus) => {
    setUploadedDocuments((prevDocuments) => {
      const updatedDocuments = [...prevDocuments];
      updatedDocuments[index].status = newStatus;
      onChange({
        ...formData,
        site_plan_information_details: updatedDocuments,
      });
      return updatedDocuments;
    });
  };

  const handleCategoryChange = (index, newCategory) => {
    setUploadedDocuments((prevDocuments) => {
      const updatedDocuments = [...prevDocuments];
      updatedDocuments[index].category = newCategory;
      onChange({
        ...formData,
        site_plan_information_details: updatedDocuments,
      });
      return updatedDocuments;
    });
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
  ];

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex items-center justify-end">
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
          data={uploadedDocuments}
          actions={tableActions}
          onCategoryChange={handleCategoryChange}
          dropdownOptions={dropdownOptions}
        />
      </div>
    </div>
  );
};

export default SiteInformation;
