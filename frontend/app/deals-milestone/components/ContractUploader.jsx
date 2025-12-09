"use client";
import { useState, useEffect } from "react";
import Service from "@/app/lib/services/api.services";
import { decryptData } from "@/app/lib/services/crypto";
import {
  UploadContract,
  PdfContainer,
  ContractUploaded,
  LoanAgreementUploaded,
  EscrowOpeningDocument,
  ClosingDocument,
} from "./SignatureInput";
import { useSearchParams } from "next/navigation";

const ContractUploader = ({
  uploadData,
  userData: initialUserData = {},
  onChange,
}) => {
  const services = new Service();
  const [userData, setUserData] = useState(initialUserData);
  const [signature, setSignature] = useState(userData?.signature || "");
  const [signatureImage, setSignatureImage] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const role = decryptData(localStorage.getItem("role")) || "buyer";
  const [contractType, setContractType] = useState(null); // Track contract type
  const [uploadedFile, setUploadedFile] = useState(null); // Track uploaded file
  const [uploadedData, setUploadedData] = useState({});
  const searchParams = useSearchParams();

  const fetchDealData = async () => {
    try {
      const id = searchParams.get("id");
      if (!id) return;
      const result = await services.get(`user/get-specific-deal/${id}`);

      if (result?.stage) {
        setUploadedData(result.stage);
        return result.stage; // return data immediately
      }
    } catch (error) {
      console.error("Error fetching deal data:", error);
    }
  };

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchDealData();
      if (data) {
        console.log("Got data immediately:", data);
      }
    };
    loadData();
  }, []);

  const fetchAndPreparePdf = async () => {
    try {
      const response = await services.get("/user/get-deal-template/LOI");
      if (response?.status && response?.document?.attachment) {
        const { data, contentType, filename } = response.document.attachment;
        const blob = new Blob([new Uint8Array(data.data)], {
          type: contentType,
        });
        const file = new File([blob], filename, { type: blob.type });
        const filePreviewUrl = URL.createObjectURL(file);
        setFileUrl(filePreviewUrl);
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
    }
  };

  useEffect(() => {
    fetchAndPreparePdf();
  }, []);

  // Handle input change (signature, etc.)
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...userData, [name]: value };
    uploadData = { ...uploadData, [`${role}_${name}`]: value };

    setUserData(updatedData);
    setSignature(value);
  };

  // Handle contract type change
  const handleContractTypeChange = (newContractType) => {
    setContractType(newContractType);
  };

  // Handle file upload
  const handleFileUpload = (fileInfo) => {
    setUploadedFile(fileInfo);
  };

  //  Whenever state changes → send latest combined data to parent
  useEffect(() => {
    const combinedData = {
      ...userData,
      contractType,
      uploadedFile,
    };

    if (onChange) {
      onChange(combinedData);
    }
  }, [userData, contractType, uploadedFile]);

  // to handle contract pdf preview
  const url = uploadedFile?.fileUrl || fileUrl;
  return (
    <div className="flex flex-col md:flex-row gap-5">
      <div className="flex flex-col gap-5 w-full md:w-1/2">
        {!uploadedData?.stage_number ? (
          <p>Loading data...</p>
        ) : uploadedData?.stage_number === 3 &&
          uploadedData?.status === "waitingForConcierge" &&
          uploadedData?.seller_signature === "true" ? (
          <ContractUploaded />
        ) : uploadedData?.stage_number === 4 &&
          uploadedData?.status === "waitingForBuyer" ? (
          <LoanAgreementUploaded />
          //stage 5 started
        ) : uploadedData?.stage_number === 5 &&
          uploadedData?.status === "waitingForSeller" &&
          role === "buyer" ? (
          <EscrowOpeningDocument />
        ) : uploadedData?.stage_number === 5 &&
          uploadedData?.status === "waitingForSeller" &&
          role === "seller" ? (
          <ClosingDocument />
        ) : (
          <UploadContract
            signature={signature}
            handleInputChange={handleInputChange}
            signatureImage={signatureImage}
            onFileUpload={handleFileUpload}
            onContractTypeChange={handleContractTypeChange}
            fileUrll={fileUrl}
          />
        )}
      </div>
      <PdfContainer fileUrl={url} />
    </div>
  );
};

export default ContractUploader;
