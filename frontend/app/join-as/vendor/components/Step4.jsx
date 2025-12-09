import React from "react";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { AttachmentsTable } from "@/app/components/Tables";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import { useState } from "react";
import styles from "@/app/styles/styles";

const Step4 = ({ formData }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [dropdownOptions, setDropdownOptions] = useState(["Certificate"]);

  const handleFilesUploaded = (filesWithMetadata) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    // Combine with existing documents
    const newDocuments = [...uploadedDocuments, ...formattedFiles];
    setUploadedDocuments(newDocuments);

    // Update the formData with the new documents
    onChange({ ...userData, concierge_information: newDocuments });

    // Log the uploaded documents
    console.log("Uploaded Documents:", newDocuments);
  };

  const handleDeleteDocument = (index) => {
    const updatedDocuments = uploadedDocuments.filter((_, i) => i !== index);
    setUploadedDocuments(updatedDocuments);
    onChange({ ...formData, concierge_information: updatedDocuments });
  };

  const togglePopup = () => {
    setShowPopup(!showPopup);
  };

  const headers = ["Title", "Uploaded Date", "Uploaded By" , "Actions"];
  const actions = [
    {
      icon: FiTrash2,
      onClick: (rowIndex) => handleDeleteDocument(rowIndex),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-5">
        <h5 className={`${styles.heading5} text-gray`}>
          License & Certifications
        </h5>
        <button
          onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
        >
          <FiPlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
        {showPopup && (
          <UploadAttachmentPopup
            onClose={() => setShowPopup(false)}
            onFilesUploaded={handleFilesUploaded}
            dropdownOptions={dropdownOptions}
          />
        )}
      </div>

      <div className="overflow-x-auto">
        <AttachmentsTable
          headers={headers}
          data={uploadedDocuments}
          actions={actions}
          dropdownOptions={dropdownOptions}
        />
      </div>
    </div>
  );
};

export default Step4;
