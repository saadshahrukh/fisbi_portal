import React, { useState, useEffect } from "react";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import {
  AiOutlinePlus,
  AiOutlineDelete,
  AiOutlineDownload,
} from "react-icons/ai";
import styles from "@/app/styles/styles";
import { AttachmentsTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";

const SupportingDocuments = ({ onChange, dealID }) => {
  let userData = {};
  const [showPopup, setShowPopup] = useState(false);
  const [dropdownOptions] = useState([
    "Prequalification Letter",
    "Financial Analysis",
    "Proof of Funds",
    "Credit Report",
    "Rent-Roll Analysis",
    "12-month Trailing Data",
    "Sales Comparable",
    "General Documents",
  ]);
  const services = new Service();
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  // (userData || [])?.map((file) => ({
  //   name: file.filename,
  //   category: file.category || "Uncategorized",
  //   status: file.status,
  //   uploadDate: new Date(file.uploadDate).toLocaleDateString(),
  //   uploadedBy: file.uploadedBy,
  // })) || []
  const [fileObjects, setFileObjects] = useState([]);

  useEffect(() => {
    const convertBase64ToFileObjects = async () => {
      const attachments = userData || [];
      console.log(1);
      if (attachments && attachments.length > 0) {
        const filePromises = attachments?.map(async (file) => {
          const blob = await binaryStringToBlob(file.data, file.contentType);
          return blobToFile(blob, file.filename);
        });
        const resolvedFiles = await Promise.all(filePromises);
        if (resolvedFiles && resolvedFiles.length > 0) {
          setFileObjects(resolvedFiles);
        }
      }
    };
    convertBase64ToFileObjects();
  }, [userData]);

  userData.attachments = fileObjects;
  userData.attachments_information = uploadedDocuments;
  const fetchAttachments = async () => {
    try {
      const response = await services.get(
        `/user/get-deal-attachment?id=${dealID}`
      );

      if (response?.status) {
        const attachments = response?.attachment || [];
        console.log(attachments);
        // Prepare uploaded documents metadata
        const newUploadedDocuments = attachments.map((file) => ({
          name: file.filename,
          category: file.category || "Uncategorized",
          status: file.status,
          uploadDate: new Date(file.uploadDate).toLocaleDateString(),
          uploadedBy: file.uploadedBy,
          id: file._id,
        }));

        // Prepare file objects from base64 data
        const filePromises = attachments.map(async (file) => {
          const blob = await binaryStringToBlob(file.data, file.contentType);
          return blobToFile(blob, file.filename);
        });

        // This will resolve the file blobs and convert them into File objects
        const resolvedFiles = await Promise.all(filePromises);

        // Debugging logs
        console.log("Resolved Files:", resolvedFiles);

        // Step 1: Update the state with new documents (Avoid duplicate documents)
        setUploadedDocuments((prevDocuments) => {
          const prevDocs = prevDocuments || [];

          // Find new documents by comparing 'name' and 'uploadDate'
          const uniqueDocuments = newUploadedDocuments.filter(
            (doc) =>
              !prevDocs.some(
                (prevDoc) =>
                  prevDoc.name === doc.name &&
                  prevDoc.uploadDate === doc.uploadDate
              )
          );

          console.log("Unique Documents to Add:", uniqueDocuments);
          return [...prevDocs, ...uniqueDocuments]; // Merge and return
        });

        // Step 2: Update the state with new files (Avoid duplicate files)
        setFileObjects((prevFileObjects) => {
          const prevFiles = prevFileObjects || [];

          // Find new files by comparing 'name', 'lastModified', and 'size'
          const uniqueFiles = resolvedFiles.filter(
            (newFile) =>
              !prevFiles.some(
                (prevFile) =>
                  prevFile.name === newFile.name &&
                  prevFile.lastModified === newFile.lastModified &&
                  prevFile.size === newFile.size
              )
          );

          // Debugging logs
          console.log("Unique Files to Add:", uniqueFiles);
          return [...prevFiles, ...uniqueFiles]; // Merge and return
        });
      } else {
        console.error("Failed to fetch attachments:", response?.message);
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
    }
  };

  const deleteAttachment = async (id) => {
    try {
      const response = await services.delete(
        `/user/delete-attachment?dealId=${dealID}&id=${id}`
      );

      if (response?.status) {
        return true;
        await fetchAttachments();
      } else {
        return false;
        // console.error("Failed to fetch attachments:", response?.message);
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
      return false;
    }
  };
  const updateAttachmentStatus = async (id, status) => {
    try {
      const response = await services.patch(
        `/user/update-attachment-status?dealId=${dealID}&id=${id}&status=${status}`,
        {}
      );

      if (response?.status) {
        return true;
        // await fetchAttachments();
      } else {
        return false;
      }
    } catch (error) {
      console.error("Error fetching attachments:", error);
      return false;
    }
  };
  useEffect(() => {
    fetchAttachments();
  }, []);

  const togglePopup = () => {
    setShowPopup((prev) => !prev);
  };

  const handleFilesUploaded = async (filesWithMetadata, newFileObjects) => {
    try {
      // Step 1: Merge new documents with the existing state
      // setUploadedDocuments((prevDocuments) => {
      //   const prevDocs = prevDocuments || [];

      //   // Prepare new documents from metadata
      //   const newDocs = filesWithMetadata.map((file) => ({
      //     name: file.name,
      //     category: file.category || "Uncategorized",
      //     status: "Not Verified",
      //     uploadDate: new Date(file.uploadedDate).toLocaleDateString(),
      //     uploadedBy: file.uploadedBy,
      //   }));

      //   // Filter unique documents by name and uploadDate
      //   const uniqueDocuments = newDocs.filter(
      //     (newDoc) =>
      //       !prevDocs.some(
      //         (prevDoc) =>
      //           prevDoc.name === newDoc.name &&
      //           prevDoc.uploadDate === newDoc.uploadDate
      //       )
      //   );

      //   // Merge and return updated documents
      //   return [...prevDocs, ...uniqueDocuments];
      // });

      // // Step 2: Merge new files with existing files
      // setFileObjects((prevFileObjects) => {
      //   const prevFiles = prevFileObjects || [];

      //   // Filter unique files by comparing name, lastModified, and size
      //   const uniqueFiles = newFileObjects.filter(
      //     (newFile) =>
      //       !prevFiles.some(
      //         (prevFile) =>
      //           prevFile.name === newFile.name &&
      //           prevFile.lastModified === newFile.lastModified &&
      //           prevFile.size === newFile.size
      //       )
      //   );

      //   // Merge and return updated files
      //   return [...prevFiles, ...uniqueFiles];
      // });

      // // Step 3: Prepare form data for uploading files
      const formData = new FormData();
      newFileObjects.forEach((file, index) => {
        formData.append(`attachment`, file);
        formData.append(
          `attachment_information[${index}]`,
          JSON.stringify(filesWithMetadata[index])
        );
      });

      // Step 4: Upload files to the server
      const response = await services.post(
        `/user/upload-deal-attachment/${dealID}`,
        formData
      );

      if (response?.status) {
        console.log("Files uploaded successfully:", response);
        fetchAttachments(); // Refresh attachments after successful upload
      } else {
        console.error("Failed to upload files:", response?.message);
      }
    } catch (error) {
      console.error("Error uploading files:", error);
    }
  };

  const handleDeleteDocument = async (index, id) => {
    console.log(uploadedDocuments[index]);
    if (uploadedDocuments[index]) {
      if (await deleteAttachment(uploadedDocuments[index].id)) {
        // await fetchAttachments();
        setUploadedDocuments((prevDocuments) =>
          prevDocuments.filter((_, i) => i !== index)
        );
        setFileObjects((prevFileObjects) =>
          prevFileObjects.filter((_, i) => i !== index)
        );
      }
    }
  };

  const handleCategoryChange = async (index, newCategory) => {
    if (uploadedDocuments[index]) {
      if (
        await updateAttachmentStatus(uploadedDocuments[index].id, newCategory)
      ) {
        //
        // await fetchAttachments();
        setUploadedDocuments((prevDocuments) => {
          const updatedDocuments = [...prevDocuments];
          updatedDocuments[index].category = newCategory;
          onChange({ ...userData, attachments_information: updatedDocuments });
          return updatedDocuments;
        });
      }
    }
  };

  const handleDownloadDocument = (index) => {
    const file = fileObjects[index];
    if (file) {
      const url = URL.createObjectURL(file);
      const link = document.createElement("a");
      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } else {
      console.error("File not found for download");
    }
  };

  function binaryStringToBlob(binaryString, mimeType) {
    const byteArray = new Uint8Array(binaryString.data);
    return new Blob([byteArray], { type: mimeType });
  }

  function blobToFile(blob, filename) {
    return new File([blob], filename, { type: blob.type });
  }

  const tableActions = [
    {
      label: "Delete",
      icon: AiOutlineDelete,
      onClick: handleDeleteDocument,
    },
    {
      label: "Download",
      icon: AiOutlineDownload,
      onClick: handleDownloadDocument,
    },
  ];

  const tableHeaders = [
    "Title",
    "Attachment Type",
    "Status",
    "Uploaded Date",
    "Uploaded By",
    "Actions",
  ];

  useEffect(() => {
    const updatedUserData = {
      ...userData,
      attachments: fileObjects,
      attachments_information: uploadedDocuments,
    };

    onChange(updatedUserData);
  }, [fileObjects, uploadedDocuments]);

  return (
    <div className="flex flex-col p-5 gap-5">
      <div className="flex items-end justify-between gap-5">
        <div className="flex flex-col gap-1">
          <h5 className={`${styles.heading5} text-gray`}>
            Supporting Documents
          </h5>
          <p className={`${styles.inputText}`}>
            Please upload the following documents:
          </p>
          <p className={`${styles.inputText}`}>
            1. Proof of Funds or Loan Quote. &nbsp; &nbsp; 2. Buyer Bio or Real
            Estate Track Record & Current Real Estate Holdings.
          </p>
        </div>
        <button
          onClick={togglePopup}
          className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
        >
          <AiOutlinePlus className="inline-block mr-2" />
          <span>Upload Files</span>
        </button>
      </div>

      {showPopup && (
        <UploadAttachmentPopup
          onClose={togglePopup}
          onFilesUploaded={handleFilesUploaded}
          dropdownOptions={dropdownOptions}
        />
      )}

      <div className="overflow-x-auto">
        {Array.isArray(uploadedDocuments) && (
          <AttachmentsTable
            headers={tableHeaders}
            data={uploadedDocuments}
            actions={tableActions}
            dropdownOptions={dropdownOptions}
            onCategoryChange={handleCategoryChange}
          />
        )}
      </div>
    </div>
  );
};

export default SupportingDocuments;
