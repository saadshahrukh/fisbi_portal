import React, { useState, useEffect } from "react";
import { AiOutlinePlus, AiOutlineDelete, AiOutlineCheck, AiOutlineClose, AiOutlineDownload } from "react-icons/ai";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { DialogBox } from "@/app/shared/components/Popups";
import { AttachmentsTable } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

const Certifications = ({ userData = {}, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [fileObjects, setFileObjects] = useState([]);
  const [attachmentTypes] = useState(["Certificate", "Diploma"]);

  useEffect(() => {
    const mappedDocuments = (userData.certifications || []).map((file) => ({
      title: file.filename || file.name,  // Adding title
      category: file.category || "Uncategorized",
      status: file.status || "Not Verified",
      uploadDate: new Date(file.uploadDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy || "Unknown",
    }));

    const validFiles = (userData.certifications || []).filter((file) => Object.keys(file).length > 0);

    setDocuments(mappedDocuments);
    setFileObjects(validFiles);
  }, [userData]);

  const togglePopup = () => setShowPopup((prev) => !prev);

  const handleFileUpload = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      title: file.name || file.filename, // Adding title
      category: file.category || "Uncategorized",
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy || "Unknown",  // Adding uploadedBy
    }));

    const updatedDocuments = [...documents, ...formattedFiles];
    const updatedFiles = [...fileObjects, ...newFileObjects];

    setDocuments(updatedDocuments);
    setFileObjects(updatedFiles);

    onChange({
      ...userData,
      certifications: updatedFiles,
      certification_information: updatedDocuments,
    });
  };

  const deleteDocument = (index) => {
    const updatedDocs = documents.filter((_, i) => i !== index);
    const updatedFiles = fileObjects.filter((_, i) => i !== index);

    setDocuments(updatedDocs);
    setFileObjects(updatedFiles);

    onChange({
      ...userData,
      certifications: updatedFiles,
      certification_information: updatedDocs,
    });
  };

  const updateStatus = (index, status) => {
    const updatedDocuments = [...documents];
    updatedDocuments[index].status = status;

    setDocuments(updatedDocuments);
    onChange({
      ...userData,
      certification_information: updatedDocuments,
    });
  };

  const updateCategory = (index, category) => {
    const updatedDocuments = [...documents];
    updatedDocuments[index].category = category;

    setDocuments(updatedDocuments);
    onChange({
      ...userData,
      certification_information: updatedDocuments,
    });
  };

  const downloadFile = (index) => {
    const file = fileObjects[index];
    if (file && file.data && file.filename) {
      const byteCharacters = atob(file.data); // decode base64 string
      const byteNumbers = Array.from(byteCharacters, (char) => char.charCodeAt(0));
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: file.contentType || "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      console.error("Invalid file structure for download.");
    }
  };

  const approveDocument = (index) => updateStatus(index, "Approved");
  const rejectDocument = (index) => updateStatus(index, "Rejected");

  const tableHeaders = ["Title", "Type", "Status", "Date", "Uploaded By", "Actions"];

  const tableActions = [
    { label: "Approve", icon: AiOutlineCheck, onClick: approveDocument },
    { label: "Reject", icon: AiOutlineClose, onClick: rejectDocument },
    { label: "Delete", icon: AiOutlineDelete, onClick: deleteDocument },
    { label: "Download", icon: AiOutlineDownload, onClick: downloadFile },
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
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
        >
          <AiOutlinePlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
        {showPopup && (
          <UploadAttachmentPopup
            onClose={togglePopup}
            onFilesUploaded={handleFileUpload}
            dropdownOptions={attachmentTypes}
          />
        )}
      </div>

      <div className="overflow-x-auto">
        <AttachmentsTable
          headers={tableHeaders}
          data={documents}
          actions={tableActions}
          onCategoryChange={updateCategory}
          dropdownOptions={attachmentTypes}
        />
      </div>
    </div>
  );
};

export default Certifications;
