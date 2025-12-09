import { useState, useEffect } from "react";
import Service from "@/app/lib/services/api.services";
import { decryptData } from "@/app/lib/services/crypto";
import UploadContract from "./UploadContract"; // Ensure correct import
import PdfContainer from "./PdfContainer"; // Ensure PdfContainer is imported

const ContractUpload = ({
  uploadData,
  userData: initialUserData = {},
  onChange,
}) => {
  const services = new Service();
  const [userData, setUserData] = useState(initialUserData);
  const [fileUrl, setFileUrl] = useState("");
  const [selectedContracts, setSelectedContracts] = useState({
    fsbiContract: false,
    airContract: false,
    customContract: false,
  });
  const [fileName, setFileName] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const role = decryptData(localStorage.getItem("role")) || "buyer";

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

  const handleContractSelection = (e) => {
    const { name } = e.target;
    setSelectedContracts({
      fsbiContract: name === "fsbiContract",
      airContract: name === "airContract",
      customContract: name === "customContract",
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
    } else {
      setFileName("");
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-5">
      <UploadContract
        selectedContracts={selectedContracts}
        handleContractSelection={handleContractSelection}
        handleFileChange={handleFileChange}
        fileName={fileName}
        formErrors={formErrors}
      />
      <PdfContainer fileUrl={fileUrl} />
    </div>
  );
};

export { ContractUpload };
