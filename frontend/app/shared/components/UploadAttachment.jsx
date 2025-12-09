import React, { useState } from "react";
import styles from "@/app/styles/styles";
import {
  AiOutlineClose,
  AiOutlineUpload,
  AiOutlineDelete,
  AiOutlineFile,
} from "react-icons/ai";

export const UploadAttachmentPopup = ({
  onClose,
  onFilesUploaded,
  dropdownOptions,
}) => {
  const [files, setFiles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [errors, setErrors] = useState({});

  const maxFiles = 5;
  const maxFileSize = 5 * 1024 * 1024; // 5 MB
  const allowedFileType = "application/pdf";

  const handleFileUpload = () => {
    if (files.length >= maxFiles) {
      alert(`You can upload up to ${maxFiles} files only.`);
      return;
    }

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".pdf";

    fileInput.onchange = (e) => {
      const newFile = e.target.files[0];
      if (!newFile) return;

      if (newFile.type !== allowedFileType) {
        alert("Only PDF files are allowed.");
        return;
      }
      if (newFile.size > maxFileSize) {
        alert(`File size exceeds the ${maxFileSize / (1024 * 1024)} MB limit.`);
        return;
      }

      setFiles([...files, newFile]);
      setCategories([...categories, ""]);
      setErrors((prev) => ({ ...prev, [files.length]: "" }));
    };

    fileInput.click();
  };

  const handleFileDelete = (index) => {
    setFiles(files.filter((_, i) => i !== index));
    setCategories(categories.filter((_, i) => i !== index));
    setErrors((prev) => {
      const { [index]: _, ...rest } = prev;
      return rest;
    });
  };

  const handleCategoryChange = (index, value) => {
    setCategories(categories.map((cat, i) => (i === index ? value : cat)));
    setErrors((prev) => ({
      ...prev,
      [index]: value ? "" : "Category is required.",
    }));
  };

  const getAvailableOptions = (index) => {
    const selected = new Set(categories);
    selected.delete(categories[index]);
    return dropdownOptions?.filter((option) => !selected.has(option)) || [];
  };

  const handleSave = () => {
    const newErrors = {};
    categories.forEach((cat, i) => {
      if (!cat) newErrors[i] = "Category is required.";
    });

    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      return;
    }

    const metadata = files.map((file, index) => ({
      name: file.name,
      type: file.type,
      category: categories[index],
      uploadedDate: new Date().toISOString().split("T")[0],
      uploadedBy: localStorage.getItem("username"),
      fileUrl : URL.createObjectURL(file)
    }));

    onFilesUploaded(metadata, files);
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray bg-opacity-50 z-10">
      <div className="bg-white rounded-lg w-11/12 md:w-1/2 p-6">
        <div className="flex justify-between items-center">
          <h6 className={`${styles.heading6} text-gray`}>Attachments</h6>
          <button className="text-gray-600" onClick={onClose}>
            <AiOutlineClose />
          </button>
        </div>

        <hr className="border-gray-200 my-2" />

        <div id="fileList">
          {files.map((file, index) => (
            <div key={index} className="flex items-center justify-between mb-2">
              <div className="flex items-center w-2/4">
                <AiOutlineFile className="text-gray h-4 w-4 mr-2" />
                <span className={`${styles.inputText} text-gray truncate`}>
                  {file.name}
                </span>
              </div>

              <select
                value={categories[index]}
                onChange={(e) => handleCategoryChange(index, e.target.value)}
                className={`w-1/4 p-2 rounded-md ${styles.inputText}`}
              >
                <option value="" disabled>
                  Select Category
                </option>
                {getAvailableOptions(index).map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>

              <button
                className="text-gray flex items-center ml-3"
                onClick={() => handleFileDelete(index)}
              >
                <AiOutlineDelete className="mr-1" />
                Remove
              </button>
            </div>
          ))}

          {Object.entries(errors).map(
            ([index, error]) =>
              error && (
                <p key={index} className="text-red-500 text-sm">
                  {error}
                </p>
              )
          )}
        </div>

        <button
          className={`${styles.inputText} text-gray flex items-center mt-4`}
          onClick={handleFileUpload}
        >
          <AiOutlineUpload className="mr-1" />
          Upload Files
        </button>

        <hr className="border-gray-200 my-4" />

        <button
          className={`${styles.buttonFit} ${styles.buttonText}`}
          onClick={handleSave}
          disabled={!files.length}
        >
          {files.length ? "Save" : "Upload Files"}
        </button>
      </div>
    </div>
  );
};
