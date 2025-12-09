import React, { useState, useEffect } from "react";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { DialogBox } from "@/app/shared/components/Popups";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheck,
  AiOutlineClose,
} from "react-icons/ai";
import styles from "@/app/styles/styles";
import { AttachmentsTable } from "@/app/components/Tables";

const Attachments = ({ userData = {}, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [dropdownOptions] = useState([
    "Title Deed",
    "Property Survey",
    "Homeowner Association Documents",
    "Mortgage Statement",
    "Property Tax Receipts",
    "Utility Bills",
    "Disclosure Statements",
    "Sales Contract",
    "Inspection Report",
    "Appraisal Report",
    "Financial Analysis",
    "Unit Mix Data",
    "Rent-Roll Analysis",
    "12-month Trailing Data",
    "Inflation Analysis",
    "Sales Comparable",
    "General Documents",
  ]);

  const [uploadedDocuments, setUploadedDocuments] = useState(
    (userData.attachment_id?.attachment || []).map((file) => ({
      name: file.filename,
      category: file.category || "Uncategorized",
      status: file.status,
      uploadDate: new Date(file.uploadDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy,
    })) || []
  );
  const [fileObjects, setFileObjects] = useState([]);
  useEffect(() => {
    const convertBase64ToFileObjects = async () => {
      const attachments = userData.attachment_id?.attachment || [];
      const filePromises = attachments.map(async (file) => {
        const blob = await binaryStringToBlob(file.data, file.contentType);
        return blobToFile(blob, file.filename);
      });
      const resolvedFiles = await Promise.all(filePromises);
      setFileObjects(resolvedFiles);
    };

    convertBase64ToFileObjects();
  }, []);
  console.log("User Uploaded File :", userData.attachment_id?.attachment.data);
  userData.attachments = fileObjects;
  userData.attachments_information = uploadedDocuments;
  console.log("User previous Uploaded File :", userData);

  function binaryStringToBlob(binaryString, mimeType) {
    const byteArray = new Uint8Array(binaryString.data);
    return new Blob([byteArray], { type: mimeType });
  }
  function blobToFile(blob, filename) {
    return new File([blob], filename, { type: blob.type });
  }

  const togglePopup = () => {
    setShowPopup(!showPopup);
  };

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    const updatedDocuments = [...uploadedDocuments, ...formattedFiles];
    const updatedFileObjects = [...fileObjects, ...newFileObjects];

    setUploadedDocuments(updatedDocuments);
    setFileObjects(updatedFileObjects);

    onChange({
      ...userData,
      attachments: updatedFileObjects,
      attachments_information: updatedDocuments,
    });

    console.log("Uploaded Documents Metadata:", formattedFiles);
    console.log("Uploaded File Objects:", newFileObjects);
  };

  const handleDeleteDocument = (index) => {
    const updatedDocuments = uploadedDocuments.filter((_, i) => i !== index);
    const updatedFileObjects = fileObjects.filter((_, i) => i !== index);

    setUploadedDocuments(updatedDocuments);
    setFileObjects(updatedFileObjects);

    onChange({
      ...userData,
      attachments: updatedFileObjects,
      attachments_information: updatedDocuments,
    });
  };

  const handleApproveDocument = (index) => {
    handleStatusChange(index, "Approved");
  };

  const handleRejectDocument = (index) => {
    handleStatusChange(index, "Rejected");
  };

  const handleStatusChange = (index, newStatus) => {
    const updatedDocuments = [...uploadedDocuments];
    updatedDocuments[index].status = newStatus;
    setUploadedDocuments(updatedDocuments);
    onChange({ ...userData, attachments_information: updatedDocuments }); // Update form data
  };

  const handleCategoryChange = (index, newCategory) => {
    const updatedDocuments = [...uploadedDocuments];
    updatedDocuments[index].category = newCategory;
    setUploadedDocuments(updatedDocuments);
    onChange({ ...userData, attachments_information: updatedDocuments }); // Update form data
  };

  useEffect(() => {
    console.log("Uploaded Documents:", uploadedDocuments);
  }, [uploadedDocuments]);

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
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <h5 className={`${styles.heading5} text-gray`}>Attachments</h5>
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
          data={uploadedDocuments}
          actions={tableActions}
          dropdownOptions={dropdownOptions}
          onCategoryChange={handleCategoryChange}
        />
      </div>
    </div>
  );
};

export default Attachments;
