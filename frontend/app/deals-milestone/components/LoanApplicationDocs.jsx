import React, { useState, useEffect } from "react";
import DocumentUploadSection from "./LoanProcess";

export const LoanApplicationDocs = ({ userData = {}, onChange = () => {} }) => {
  const loanApplicationOptions = ["Loan Application"];
  const supportingDocumentsOptions = [
    "Proof of Funds",
    "Tax Returns",
    "Personal Financial Statements",
    "SREO",
    "Commitment Letters",
  ];

  const [loanApplicationDocuments, setLoanApplicationDocuments] = useState(
    (userData.loan_application || []).map((file) => ({
      name: file.filename,
      category: file.category || "Uncategorized",
      status: file.status,
      uploadDate: new Date(file.uploadDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy,
    }))
  );

  const [supportingDocuments, setSupportingDocuments] = useState(
    (userData.supporting_documents || []).map((file) => ({
      name: file.filename,
      category: file.category || "Uncategorized",
      status: file.status,
      uploadDate: new Date(file.uploadDate).toLocaleDateString(),
      uploadedBy: file.uploadedBy,
    }))
  );

  useEffect(() => {
    onChange((prev) => ({
      ...prev,
      loan_application: loanApplicationDocuments,
      supporting_documents: supportingDocuments,
    }));
  }, [loanApplicationDocuments, supportingDocuments]);

  return (
    <div className="flex flex-col gap-5">
      <DocumentUploadSection
        title="Loan Application Submission"
        dropdownOptions={loanApplicationOptions}
        documents={loanApplicationDocuments}
        setDocuments={setLoanApplicationDocuments}
      />

      <DocumentUploadSection
        title="Supporting Documents"
        dropdownOptions={supportingDocumentsOptions}
        documents={supportingDocuments}
        setDocuments={setSupportingDocuments}
      />
    </div>
  );
};
