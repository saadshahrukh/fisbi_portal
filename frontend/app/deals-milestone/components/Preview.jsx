import { useState, useEffect } from "react";
import Service from "@/app/lib/services/api.services";
import { decryptData } from "@/app/lib/services/crypto";
import { StageonePeriodBuyer } from "@/app/deals-milestone/components/Dailog";
import {
  UploadContract,
  SignatureInput,
  SignatureCanvas,
  PdfContainer,
} from "@/app/deals-milestone/components/SignatureInput";

const SignaturePreview = ({
  uploadData,
  onFileUpload,
  userData: initialUserData = {},
  onChange,
}) => {
  const [file, setFile] = useState(null);
  const services = new Service();
  const [userData, setUserData] = useState(initialUserData);
  const [signature, setSignature] = useState(userData?.signature || "");
  const [signatureImage, setSignatureImage] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const role = decryptData(localStorage.getItem("role")) || "buyer";

  // fetch PDF template on mount
  const fetchAndPreparePdf = async () => {
    try {
      const response = await services.get("/user/get-deal-template/LOI");
      if (response?.status && response?.document?.attachment) {
        const { data, contentType, filename } = response.document.attachment;
        const blob = new Blob([new Uint8Array(data.data)], { type: contentType });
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

  useEffect(() => {
    if (signatureImage && typeof onChange === "function") {
      const updatedData = { ...userData, sign:signatureImage };
      setUserData(updatedData);
      onChange(updatedData); // send to parent (DealMilestone)
    }
  }, [signatureImage]); // runs whenever signatureImage changes

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...userData, [name]: value };
    uploadData = { ...uploadData, [`${role}_${name}`]: value };
    setUserData(updatedData);
    setSignature(value);

    if (typeof onChange === "function") {
      onChange(updatedData);
    }
  };

  const handleFileUpload = (fileData) => {
    setFile(fileData.file);
    setFileUrl(fileData.fileUrl);
  };

  const deadline = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();

  return (
    <div className="flex flex-col md:flex-row gap-5">
      <div className="flex flex-col gap-5 w-full md:w-1/2 !bg-white">
        <SignatureInput
          signature={signature}
          handleInputChange={handleInputChange}
          onFileUpload={handleFileUpload}
          signatureImage={signatureImage}
        />

        <SignatureCanvas
          signature={signature}
          setSignatureImage={setSignatureImage}
        />

        <hr
          style={{
            border: "1",
            borderTop: "2px solid #ddd",
            margin: "10px 10px",
          }}
        />

        <StageonePeriodBuyer targetDate={deadline} />

        {/* Optional future UploadContract component */}
        {/* <UploadContract onFileUpload={onFileUpload} /> */}
        {/* {file && <p>File Selected : {file.name}</p>} */}
      </div>

      <PdfContainer fileUrl={fileUrl} />
    </div>
  );
};

export default SignaturePreview;
