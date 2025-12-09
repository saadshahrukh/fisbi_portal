import React, { useState } from "react";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineCheck,
  AiOutlineClose,
} from "react-icons/ai";
import {
  DynamicInput,
  DynamicDropdown,
  CustomCheckbox,
} from "@/app/components/DynamicComponents";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { AttachmentsTable } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

const FinancialInformationForm = ({ formData, onChange, formErrors , isEditing }) => {
  const [offeringConcession, setOfferingConcession] = useState(
    formData.offering_concession || false
  );
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState(
    formData.financial_information_details || []
  );
  const [fileObjects, setFileObjects] = useState(
    formData.financial_information || []
  );
  const [dropdownOptions] = useState([
    "Mortgage Statement",
    "Property Tax Receipts",
    "Utility Bills",
    "Financial Analysis",
    "12-month Trailing Data",
    "Rent-Roll Analysis",
    "Sales Comparable",
    "Inflation Analysis",
  ]);

  const togglePopup = () => setShowPopup((prev) => !prev);

  const handleInputChange = (e) => {
    const { name, value } = e.target;


     //  ➤ Pro Forma Cap: allow only up to 2 digits, no "e", no letters
  if (name === "pro_forma_cap") {
    // Remove non-digits, then limit length to 2
    const digitsOnly = value.replace(/\D/g, "").slice(0, 2);
    return onChange({ ...formData, [name]: digitsOnly });
  }
  onChange({ ...formData, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { checked } = e.target;
    setOfferingConcession(checked);
    onChange({ ...formData, offering_concession: checked });
  };

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      category: file.category || "Uncategorized", // Default category if not provided
      status: "Not Verified",
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    const updatedDocuments = [...uploadedDocuments, ...formattedFiles];
    const updatedFileObjects = [...fileObjects, ...newFileObjects];

    setUploadedDocuments(updatedDocuments);
    setFileObjects(updatedFileObjects);

    onChange({
      ...formData,
      financial_information: updatedFileObjects,
      financial_information_details: updatedDocuments,
    });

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
      financial_information: fileObjects.filter((_, i) => i !== index),
      financial_information_details: uploadedDocuments.filter(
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
        financial_information_details: updatedDocuments,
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
        financial_information_details: updatedDocuments,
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
      <div className="flex flex-row justify-between gap-5">
        <DynamicInput
          label="Pro Forma Cap"
          type="text"
          inputMode="numeric"            // ← numeric keyboard on mobile
          maxLength={2} 
          name="pro_forma_cap"
          value={formData.pro_forma_cap}
          onChange={handleInputChange}
          placeholder="Enter Pro Forma Cap"
          error={formErrors.pro_forma_cap}
          width="w-full md:w-1/2"
            disabled={!isEditing} 
        />

        <DynamicDropdown
          label="Financing Terms"
          name="terms"
          value={formData.terms}
          onChange={handleInputChange}
          options={[
            { value: "fixed_rate", label: "Fixed Rate" },
            { value: "variable_rate", label: "Variable Rate" },
            { value: "interest_only", label: "Interest Only" },
            { value: "cash", label: "Cash" },
            { value: "seller_financing", label: "Seller Financing" },
          ]}
          error={formErrors.terms}
          width="w-full md:w-1/2"
            disabled={!isEditing} 
        />
      </div>

      <CustomCheckbox
        id="offering_concession"
        label="Offering Concession"
        name="offering_concession"
        checked={offeringConcession}
        onChange={handleCheckboxChange}
        error={null}
          disabled={!isEditing} 
      />

      {offeringConcession && (
        <DynamicInput
          label="Concession Description"
          type="textarea"
          name="concession_description"
          value={formData.concession_description}
          onChange={handleInputChange}
          error={formErrors.concession_description}
          width="w-full"
          placeholder="Provide a description for the concession"
            disabled={!isEditing} 
        />
      )}

      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-5">
          <h5 className={`${styles.heading5} text-gray`}>
            Financial Documents
          </h5>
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
                disabled={!isEditing} 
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
    </div>
  );
};

export default FinancialInformationForm;
