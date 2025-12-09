import React, { useState, useEffect } from "react";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { DialogBox } from "@/app/shared/components/Popups";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheck,
  AiOutlineClose,
  AiOutlineDownload,
} from "react-icons/ai";
import styles from "@/app/styles/styles";
import { AttachmentsTable } from "@/app/components/Tables";

// Helper: Convert base64 to Blob
const base64ToBlob = (base64, mimeType) => {
  const byteChars = atob(base64);
  const byteArrays = [];
  for (let i = 0; i < byteChars.length; i += 512) {
    const slice = byteChars.slice(i, i + 512);
    const byteNumbers = new Array(slice.length).fill(0).map((_, j) => slice.charCodeAt(j));
    const byteArray = new Uint8Array(byteNumbers);
    byteArrays.push(byteArray);
  }
  return new Blob(byteArrays, { type: mimeType });
};

const blobToFile = (blob, filename) => {
  return new File([blob], filename, { type: blob.type });
};

const Attachments = ({ userData = {}, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [fileObjects, setFileObjects] = useState([]);

  const dropdownOptions = [
    "Prequalification Letter",
    "Pre-approval Letter",
    "Proof of Funds",
    "Credit Report",
    "Tax Returns",
    "Bank Statements",
    "Purchase Agreement",
    "General Documents",
  ];

  // On mount: decode and restore file objects from attachment_id
  useEffect(() => {
    const loadAttachments = async () => {
      const attachments = userData.attachment_id?.attachment || [];
      const documents = [];
      const files = [];

      for (let file of attachments) {
        try {
          const blob = base64ToBlob(file.data, file.contentType);
          const fileObj = blobToFile(blob, file.filename);
          documents.push({
            name: file.filename,
            category: file.category || "Uncategorized",
            status: file.status || "Not Verified",
            uploadDate: new Date(file.uploadDate).toLocaleDateString(),
            uploadedBy: file.uploadedBy || "Unknown",
          });
          files.push(fileObj);
        } catch (err) {
          console.error("Error decoding attachment:", err);
        }
      }

      setUploadedDocuments(documents);
      setFileObjects(files);
    };

    loadAttachments();
  }, [userData.attachment_id]);

  // Sync data upward
  useEffect(() => {
    onChange((prev) => ({
      ...prev,
      attachments: fileObjects,
      attachments_information: uploadedDocuments,
    }));
  }, [fileObjects, uploadedDocuments]);

  const togglePopup = () => setShowPopup((prev) => !prev);

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formatted = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: new Date(file.uploadedDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy || "Unknown",
    }));

    setUploadedDocuments((prev) => [...prev, ...formatted]);
    setFileObjects((prev) => [...prev, ...newFileObjects]);
  };

  const handleDeleteDocument = (index) => {
    setUploadedDocuments((prev) => prev.filter((_, i) => i !== index));
    setFileObjects((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStatusChange = (index, newStatus) => {
    setUploadedDocuments((prev) => {
      const updated = [...prev];
      updated[index].status = newStatus;
      return updated;
    });
  };

  const handleCategoryChange = (index, newCategory) => {
    setUploadedDocuments((prev) => {
      const updated = [...prev];
      updated[index].category = newCategory;
      return updated;
    });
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
      alert("File not available for download.");
    }
  };

  const tableHeaders = [
    "File Name",
    "Attachment Type",
    "Status",
    "Uploaded Date",
    "Uploaded By",
    "Actions",
  ];

  const tableActions = [
    { label: "Approve", icon: AiOutlineCheck, onClick: (i) => handleStatusChange(i, "Approved") },
    { label: "Reject", icon: AiOutlineClose, onClick: (i) => handleStatusChange(i, "Rejected") },
    { label: "Delete", icon: AiOutlineDelete, onClick: handleDeleteDocument },
    { label: "Download", icon: AiOutlineDownload, onClick: handleDownloadDocument },
  ];

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <h5 className={`${styles.heading5} text-gray`}>Attachments</h5>
          <DialogBox
            iconSize={16}
            content="Supported file formats include PDF and DOCX."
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
        {uploadedDocuments.length > 0 && (
          <AttachmentsTable
            headers={tableHeaders}
            data={uploadedDocuments}
            actions={tableActions}
            dropdownOptions={dropdownOptions}
            onCategoryChange={handleCategoryChange}
          />
        )}
      </div>
    </div>
  );
};

export default Attachments;
