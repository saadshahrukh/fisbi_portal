import React, { useState } from "react";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineDownload,
} from "react-icons/ai";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { DialogBox } from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";

const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const Certifications = ({ userData = {}, onChange }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [certifications, setCertifications] = useState(
    (userData.certifications || []).map((item) => ({
      id: generateId(),
      name: item.name || "",
      file: item.file || null,
      expiryDate: item.expiryDate || "",
    }))
  );

  const togglePopup = () => setShowPopup((prev) => !prev);

  const syncToParent = (updatedCerts) => {
    const cleaned = updatedCerts.map(({ id, ...rest }) => rest);
    setCertifications(updatedCerts);
    onChange({ ...userData, certifications: cleaned });
  };

  const handleFilesUploaded = (filesWithMetadata, newFileObjects) => {
    const newCerts = filesWithMetadata.map((file, index) => ({
      id: generateId(),
      name: file.name,
      file: newFileObjects[index],
      expiryDate: file.expiryDate || "", // You can enhance the popup to collect this
    }));

    const updated = [...certifications, ...newCerts];
    syncToParent(updated);
    togglePopup();
  };

  const handleDelete = (id) => {
    const updated = certifications.filter((cert) => cert.id !== id);
    syncToParent(updated);
  };

  const handleExpiryChange = (id, date) => {
    const updated = certifications.map((cert) =>
      cert.id === id ? { ...cert, expiryDate: date } : cert
    );
    syncToParent(updated);
  };

  const handleDownload = (id) => {
    const cert = certifications.find((c) => c.id === id);
    if (cert && cert.file) {
      const url = URL.createObjectURL(cert.file);
      const link = document.createElement("a");
      link.href = url;
      link.download = cert.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex items-center justify-between gap-5">
        <div className="flex items-center gap-3">
          <h5 className={`${styles.heading5} text-gray`}>Certifications</h5>
          <DialogBox iconSize={16} content="Upload certificate files and set expiry dates if applicable." />
        </div>
        <button
          onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
        >
          <AiOutlinePlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {certifications.map((cert) => (
          <div
            key={cert.id}
            className="flex flex-col md:flex-row gap-3 items-start md:items-center border p-4 rounded-md shadow-sm"
          >
            <div className="flex-1">
              <p className="font-semibold text-gray-700">{cert.name}</p>
              <div className="mt-2">
                <label className="text-sm text-gray-600 block mb-1">Expiry Date</label>
                <input
                  type="date"
                  value={cert.expiryDate?.slice(0, 10)}
                  onChange={(e) => handleExpiryChange(cert.id, e.target.value)}
                  className="w-full md:w-64 p-2 border rounded"
                />
              </div>
            </div>

            <div className="flex flex-row gap-3 items-center">
              <button
                onClick={() => handleDownload(cert.id)}
                className="text-blue-600 hover:text-blue-800"
                title="Download"
              >
                <AiOutlineDownload size={20} />
              </button>
              <button
                onClick={() => handleDelete(cert.id)}
                className="text-red-500 hover:text-red-700"
                title="Delete"
              >
                <AiOutlineDelete size={20} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showPopup && (
        <UploadAttachmentPopup
          onClose={togglePopup}
          onFilesUploaded={handleFilesUploaded}
          dropdownOptions={["Certificate", "Diploma"]}
        />
      )}
    </div>
  );
};

export default Certifications;