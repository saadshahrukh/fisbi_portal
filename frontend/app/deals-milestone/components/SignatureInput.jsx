import { useState, useEffect, useRef } from "react";
import { Meow_Script } from "next/font/google";

import {
  DynamicInput,
  CustomCheckbox,
} from "@/app/components/DynamicComponents";
import dynamic from "next/dynamic";
import { LoadingBar } from "@/app/components/LoadingBar";
import { NotificationPopup } from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";
// import { debug } from "console";

const meowScript = Meow_Script({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const SignatureCanvas = ({ signature, setSignatureImage }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;

    // Clear previous signature
    ctx.clearRect(0, 0, width, height);

    // Ensure signature text exists
    if (signature) {
      ctx.font = `48px ${meowScript.style.fontFamily}, cursive`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#000"; // Ensure text is visible
      ctx.fillText(signature, width / 2, height / 2);
    }

    // Convert canvas to image
    const base64Image = canvas.toDataURL("image/png");
    setSignatureImage(base64Image);
  }, [signature, setSignatureImage]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={100}
      style={{ display: "none" }}
    />
  );
};

const SignatureInput = ({
  signature,
  handleInputChange,
  signatureImage,
  onFileUpload,
}) => {
  // const UploadContract = ({ onFileUpload }) => {  // Props pass honay chahiye
  //   const handleFileUpload = (event) => {
  //     const file = event.target.files[0];
  //     if (!file) return;

  //     if (!file.name.endsWith(".pdf")) {
  //       alert("Only PDF files are allowed.");
  //       return;
  //     }

  //     const fileUrl = URL.createObjectURL(file);

  //     // Call onFileUpload only if it exists
  //     if (typeof onFileUpload === "function") {
  //       onFileUpload({ file, fileUrl, fileName: file.name });
  //     } else {
  //       console.error("onFileUpload is not defined!");
  //     }
  //   };
  // };
  return (
    <div className="bg-white rounded-lg  w-full">
      <label
        className={`${styles.heading6} block w-full text-white bg-dark-slate-blue px-5 py-5 rounded-t-lg`}
      >
        Electronic Signature
      </label>
      <div className="p-5 flex flex-col gap-5">
        <DynamicInput
          label="Write Your Signature"
          type="text"
          name="signature"
          value={signature}
          onChange={handleInputChange}
        />
        {signatureImage && (
          <img
            src={signatureImage}
            alt="Signature Preview"
            className="mt-5 border rounded max-w-full h-auto"
          />
        )}
        <div className="flex flex-col gap-2.5">
          <h6 className={`${styles.labelText} text-gray`}>Disclaimer:</h6>
          <p className={`${styles.inputText} text-gray`}>
            By using this electronic signature feature, you agree that your
            e-signature is legally binding and holds the same validity as a
            handwritten signature, in accordance with applicable laws.
          </p>
        </div>
      </div>
    </div>
  );
};

const PdfViewer = dynamic(() => import("@/app/components/PdfViewer"), {
  ssr: false,
});

const PdfContainer = ({ fileUrl }) => {
  return (
    <div className="w-full md:w-2/3 rounded-xl bg-white shadow-md">
      {fileUrl ? <PdfViewer fileUrl={fileUrl} /> : <LoadingBar />}
    </div>
  );
};

//Child contract uploader in dealmilestone

const UploadContract = ({ onFileUpload, onContractTypeChange, fileUrll }) => {
  const [uploadedFile, setUploadedFile] = useState(null);
  const [selectedContract, setSelectedContract] = useState("fsbiContract"); // default FSBI
  const [fileName, setFileName] = useState("");
  const [formErrors, setFormErrors] = useState({});
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (selectedContract === "fsbiContract" && fileUrll) {
      const fileInfo = {
        file: null,
        fileUrl: fileUrll,
        fileName: "FSBI_Default.pdf",
        contractType: "fsbiContract",
      };

      // Prevent re-trigger if same file is already set
      if (!uploadedFile || uploadedFile.fileUrl !== fileUrll) {
        setUploadedFile(fileInfo);
        setFileName(fileInfo.fileName);

        if (typeof onFileUpload === "function") {
          onFileUpload(fileInfo);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedContract, fileUrll]);

  const handleContractSelection = (event) => {
    const { name } = event.target;
    setSelectedContract(name);

    if (onContractTypeChange) {
      onContractTypeChange(name);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.name.endsWith(".pdf")) {
      alert("Only PDF files are allowed.");
      return;
    }

    const fileUrl = URL.createObjectURL(file);
    const fileInfo = {
      file,
      fileUrl,
      fileName: file.name,
      contractType: selectedContract,
    };

    setUploadedFile(fileInfo);
    setFileName(file.name);

    if (typeof onFileUpload === "function") {
      onFileUpload(fileInfo);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md w-full">
      <label className="block w-full text-white bg-dark-slate-blue px-5 py-3 rounded-t-lg">
        Upload
      </label>
      <div className="p-5 flex flex-col gap-5">
        <div className="flex flex-row justify-between">
          <CustomCheckbox
            id="fsbi-contract"
            name="fsbiContract"
            label="FSBi Contract"
            checked={selectedContract === "fsbiContract"}
            onChange={handleContractSelection}
          />
          <CustomCheckbox
            id="air-contract"
            name="airContract"
            label="AIR Contract"
            checked={selectedContract === "airContract"}
            onChange={handleContractSelection}
          />
          <CustomCheckbox
            id="custom-contract"
            name="customContract"
            label="Custom Contract"
            checked={selectedContract === "customContract"}
            onChange={handleContractSelection}
          />
        </div>

        <div className="flex flex-col gap-2.5">
          <h6 className="text-gray">Disclaimer:</h6>
          <p className="text-gray">
            By selecting the custom contract, FSBi will not provide any legal
            counsel, and all legal discussions need to take place outside of the
            FSBi platform.
          </p>
        </div>

        {/* File Upload section - only visible for Custom Contract */}
        {selectedContract === "customContract" && (
          <div className="flex flex-col gap-2.5">
            <label className="text-gray-700 font-semibold">
              Upload Prequalification Letter
            </label>
            <div className="flex items-center gap-2">
              <label className="bg-dark-slate-blue text-white px-4 py-2 rounded-md cursor-pointer flex items-center gap-2">
                Choose File
                <input
                  type="file"
                  name="prequalificationLetterFile"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              {notification && (
                <NotificationPopup
                  title={notification.title}
                  message={notification.message}
                  onClose={() => setNotification(null)}
                  iconType={notification.iconType}
                  color={notification.color}
                />
              )}

              {fileName && (
                <span className="text-gray-600 truncate-filename">
                  {fileName}
                </span>
              )}
            </div>
            {formErrors?.prequalificationLetterFile && (
              <span className="text-blue-500 text-sm">
                {formErrors.prequalificationLetterFile}
              </span>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        .truncate-filename {
          max-width: 200px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }
      `}</style>
    </div>
  );
};

const ContractUploaded = () => {
  return (
    <div className="bg-white rounded-lg shadow-lg w-full py-5">
      <div className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-gray-800 text-center text-2xl font-bold" >Document Recieved</h2>
          <p className="text-gray text-center">
            Please Review the mutually Signed Contract. Once Reviewed, please
            download the document and send it to the escrow tittle agency. Click
            on proceed once you done so.
          </p>
        </div>
      </div>

      <style jsx>{`
        .truncate-filename {
          max-width: 200px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }
      `}</style>
    </div>
  );
};


const LoanAgreementUploaded = () => {
  return (
    <div className="bg-white rounded-lg shadow-lg w-full py-5">
      <div className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-gray-800 text-center text-2xl font-bold" >Loan Agreement</h2>
          <p className="text-gray text-center">
            Please Review the loan agreement and click on "Proceed" button once verified.
            
          </p>
        </div>
      </div>

      <style jsx>{`
        .truncate-filename {
          max-width: 200px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }
      `}</style>
    </div>
  );
};

const EscrowOpeningDocument = () => {
  return (
    <div className="bg-white rounded-lg shadow-lg w-full py-5">
      <div className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-gray-800 text-center text-2xl font-bold" >Escrow Opening Document</h2>
          <p className="text-gray text-center">
            Please Review the Escrow Openeing Document and click on "Proceed" button once verified.
            
          </p>
        </div>
      </div>

      <style jsx>{`
        .truncate-filename {
          max-width: 200px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }
      `}</style>
    </div>
  );
};

const ClosingDocument = () => {
  return (
    <div className="bg-white rounded-lg shadow-lg w-full py-5">
      <div className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2.5">
          <h2 className="text-gray-800 text-center text-2xl font-bold" >Closing Document</h2>
          <p className="text-gray text-center">
            Please Review the Closing Agreement and click on "Proceed" button once verified.
            
          </p>
        </div>
      </div>

      <style jsx>{`
        .truncate-filename {
          max-width: 200px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: block;
        }
      `}</style>
    </div>
  );
};




export {
  SignatureCanvas,
  SignatureInput,
  PdfContainer,
  UploadContract,
  ContractUploaded,
  LoanAgreementUploaded,
  EscrowOpeningDocument,
  ClosingDocument,
};
