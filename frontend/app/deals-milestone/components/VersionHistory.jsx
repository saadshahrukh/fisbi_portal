import styles from "@/app/styles/styles";
import React, { useState, useEffect } from "react";
import { AiOutlineDownload } from "react-icons/ai";
import { LuChevronDown } from "react-icons/lu";
import Service from "@/app/lib/services/api.services";

// Custom Accordion and AccordionItem
function Accordion({ children, className }) {
  const [open, setOpen] = React.useState(false);

  const toggleAccordion = () => {
    setOpen((prev) => !prev);
  };

  return (
    <div className={`${className} border rounded-md shadow-sm w-full`}>
      {React.Children.map(children, (child) =>
        React.cloneElement(child, { open, toggleAccordion })
      )}
    </div>
  );
}

function AccordionItem({ title, open, toggleAccordion, children }) {
  return (
    <div className="w-full">
      <div
        onClick={toggleAccordion}
        className="cursor-pointer p-4 flex justify-between items-center text-gray"
      >
        <h3 className="font-semibold">{title}</h3>
        <button
          className={`${styles.iconButton} rounded-full border-2 text-white bg-dark-slate-blue hover:text-dark-slate-blue hover:bg-white hover:border-dark-slate-blue`}
        >
          <LuChevronDown
            className={`transform transition-transform ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
      {open && <div className="p-4 border-t">{children}</div>}
    </div>
  );
}

// Table component for displaying version history
const Table = ({ children }) => (
  <table className="w-full border-collapse">{children}</table>
);

const TableHeader = ({ children }) => (
  <thead className="text-gray">{children}</thead>
);

const TableBody = ({ children }) => <tbody>{children}</tbody>;

const TableRow = ({ children }) => <tr className="border-b">{children}</tr>;

const TableHead = ({ children }) => (
  <th className={`${styles.paragraphBold} p-2 text-left w-1/4`}>{children}</th>
);

const TableCell = ({ children }) => (
  <td className={`${styles.paragraph} p-2 text-left w-1/4`}>{children}</td>
);

// Button component for download
const Button = ({ children, onClick }) => (
  <button
    onClick={onClick}
    className="bg-dark-slate-blue-100 text-dark-slate-blue rounded-full p-2"
  >
    {children}
  </button>
);

function formatDate(dateString) {
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

// VersionHistoryAccordion Component
export default function VersionHistoryAccordion({ title = "Version History" }) {
  const [versionHistory, setVersionHistory] = useState([]);
  const services = new Service();

  const fetchVersionHistory = async (dealId) => {
    try {
      const result = await services.get(
        `user/get-deal-attachment?id=${dealId}&type=LOI`
      );

      if (result?.status) {
        setVersionHistory(result.attachment);
      } else {
        throw new Error(
          result?.message || "Unable to fetch data at this time."
        );
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    const deal_id = new URLSearchParams(window.location.search).get("id");
    if (deal_id) {
      console.log("Chala");
      fetchVersionHistory(deal_id);
    } else {
      console.log("Deal id not found");
    }
  }, []);
  const convertBase64ToFileObjects = async (file) => {
    // const attachments = userData.attachment_id?.attachment || [];
    // const filePromises = attachments.map(async (file) => {
    const blob = await binaryStringToBlob(file.data, file.contentType);
    return blobToFile(blob, file.filename);
    // });
    // const resolvedFiles = await Promise.all(filePromises);
    // setFileObjects(resolvedFiles);
  };
  function binaryStringToBlob(binaryString, mimeType) {
    const byteArray = new Uint8Array(binaryString.data);
    return new Blob([byteArray], { type: mimeType });
  }
  function blobToFile(blob, filename) {
    return new File([blob], filename, { type: blob.type });
  }
  const handleDownload = async (file) => {
    console.log(file);
    if (file) {
      file = await convertBase64ToFileObjects(file);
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

  return (
    <div className="w-full max-w-full mx-auto">
      <Accordion className="w-full">
        <AccordionItem title={title}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Date Drafted</TableHead>
                <TableHead>Download</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {versionHistory.map((item, index) => (
                <TableRow key={index}>
                  <TableCell>{item.filename}</TableCell>
                  <TableCell>{item.version}</TableCell>
                  <TableCell>{formatDate(item.uploadDate)}</TableCell>
                  <TableCell>
                    <Button onClick={() => handleDownload(item)}>
                      <AiOutlineDownload className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
