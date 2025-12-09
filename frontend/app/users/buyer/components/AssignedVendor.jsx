"use client";

import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { MdOutlineSearch } from "react-icons/md";
import styles from "@/app/styles/styles";
import AlertPopUp from "@/app/shared/components/AlertPopup";
import { DialogBox } from "@/app/shared/components/Popups";
import { DataTable, Pagination } from "@/app/components/Tables";
import { AiOutlinePlus, AiOutlineEye } from "react-icons/ai";
import { FaLink } from "react-icons/fa6";
import { LoadingComponent } from "@/app/components/LoadingBar";
import Service from "@/app/lib/services/api.services";

const services = new Service();

export default function AssignedVendors({ data: overrideData = [], userId }) {
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [userData, setUserData] = useState([]);
  const [assignableVendors, setAssignableVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [popupLoading, setPopupLoading] = useState(false);


useEffect(() => {
  const fetchAssignedVendors = async () => {
    setLoading(true);
    try {
      const result = await services.post("vendor/get-request", { buyer_id: userId });
      if (result?.status) {
      const mapped = result?.data?.map((item) => {
  const v = item.vendor_id;
  return {
    id: v._id,
    vendorName: `${v.first_name} ${v.last_name}`,
    email: v.email,
    company: v.company_title,
    service: v.services?.map((s) => s.name).join(", ") || "--",
    status: item.status || v.status,
    dateAssigned: item.create_at ? new Date(item.create_at).toLocaleDateString() : "--",
    dateCompleted: item.update_at ? new Date(item.update_at).toLocaleDateString() : "--",
    contactNumber: v.phone_number,
    designation: v.company_title,
  };
}) || [];

        setUserData(mapped);
      } else {
        throw new Error(result?.message || "Failed to fetch assigned vendors.");
      }
    } catch (error) {
      setNotificationData({
        title: "Error",
        description: error.message,
        color: "border-red-400",
        iconType: "danger",
      });
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    } finally {
      setLoading(false);
    }
  };

  fetchAssignedVendors();
}, [userId]);


  const handleSearchChange = (e) => setSearchTerm(e.target.value.toLowerCase());

  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleLinkClick = (vendorId) => {
    const vendor = userData.find((v) => v.id === vendorId);
    setSelectedVendor(vendor);
    setShowAlertPopup(true);
  };

  const handleAssignVendor = async (vendorId) => {
    try {
      setLoading(true);
      const payload = {
        vendor_id: vendorId,
        buyer_id: userId,
      };

      const result = await services.post("vendor/request-to-vendor", payload);

      if (result?.status) {
        setNotificationData({
          title: "Vendor Assigned",
          description: "Vendor has been successfully assigned.",
          color: "border-green-400",
          iconType: "success",
        });
      } else {
        throw new Error(result?.message || "Unable to assign vendor.");
      }
    } catch (error) {
      setNotificationData({
        title: "Assignment Failed",
        description: error.message || "Something went wrong.",
        color: "border-red-400",
        iconType: "danger",
      });
    } finally {
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
      setLoading(false);
    }
  };

// const togglePopup = async () => {
//   setShowPopup((prev) => !prev);

//   if (!showPopup) {
//     setLoading(true);
//     try {
//       const result = await services.get("vendor/get-vendor");

//       if (result?.status) {
//         const mappedVendors = (result?.vendor || []).map((v) => ({
//           id: v._id,
//           vendorName: `${v.first_name} ${v.last_name}`,
//           email: v.email,
//           contactNumber: v.phone_number,
//           designation: v.company_title,
//         }));
//         setAssignableVendors(mappedVendors);
//       } else {
//         throw new Error(result?.message || "Unable to fetch vendors.");
//       }
//     } catch (error) {
//       setNotificationData({
//         title: "Vendor Fetch Failed",
//         description: error.message,
//         color: "border-red-400",
//         iconType: "danger",
//       });
//       setShowNotification(true);
//       setTimeout(() => setShowNotification(false), 3000);
//     } finally {
//       setLoading(false);
//     }
//   }
// };

const togglePopup = async () => {
  // If closing the popup, just hide it
  if (showPopup) {
    setShowPopup(false);
    return;
  }

  // Otherwise, open and start loading
  setShowPopup(true);
  setPopupLoading(true);

  try {
    const result = await services.get("vendor/get-vendor");

    if (result?.status) {
      const mappedVendors = (result?.vendor || []).map((v) => ({
        id: v._id,
        vendorName: `${v.first_name} ${v.last_name}`,
        email: v.email,
        contactNumber: v.phone_number,
        designation: v.company_title,
      }));
      setAssignableVendors(mappedVendors);
    } else {
      throw new Error(result?.message || "Unable to fetch vendors.");
    }
  } catch (error) {
    setNotificationData({
      title: "Vendor Fetch Failed",
      description: error.message,
      color: "border-red-400",
      iconType: "danger",
    });
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  } finally {
    setPopupLoading(false); // 🔁 Done loading in popup
  }
};



  const tableHeaders = [
    "Vendor Name",
    "Company",
    "Service",
    "Status",
    "Date Assigned",
    "Date Completed",
    "Actions",
  ];
  const headerKeyMap = {
    "Vendor Name": "vendorName",
    Company: "company",
    Service: "service",
    Status: "status",
    "Date Assigned": "dateAssigned",
    "Date Completed": "dateCompleted",
    Actions: "id",
  };

  const popupTableHeaders = [
    "Name",
    "Email Address",
    "Contact Number",
    "Designation",
    "Action",
  ];
  const popupHeaderKeyMap = {
    Name: "vendorName",
    "Email Address": "email",
    "Contact Number": "contactNumber",
    Designation: "designation",
    Action: "id",
  };

  const filtered = userData.filter((row) => {
    const matchSearch = Object.values(row).join(" ").toLowerCase().includes(searchTerm);
    const matchStatus = statusFilter === "all" || row.status.toLowerCase() === statusFilter;
    return matchSearch && matchStatus;
  });

  const totalPages = Math.ceil(filtered.length / recordsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const assignablePaginated = assignableVendors
    .filter((row) => Object.values(row).join(" ").toLowerCase().includes(searchTerm))
    .slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  const customRenderers = {
    status: (s) => (
      <span
        className={`px-3 py-1 rounded-full capitalize ${
          s === "Active"
            ? "bg-green-100 text-green-500"
            : s === "Pending"
            ? "bg-yellow-100 text-yellow-500"
            : "bg-red-100 text-red-500"
        }`}
      >
        {s}
      </span>
    ),
    id: (vendorId) => (
      <div className="flex space-x-4">
        <AiOutlineEye className="text-black cursor-pointer" size={20} />
        <FaLink
          className="text-black cursor-pointer"
          size={20}
          onClick={() => handleLinkClick(vendorId)}
        />
      </div>
    ),
  };

  return (
    <div className="w-full bg-white rounded-lg shadow p-5">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
          <div className="flex items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <h5 className={`${styles.heading5} text-gray`}>Assigned Vendors</h5>
              <DialogBox iconSize={16} content="Supported file formats include PDF and Docx." />
            </div>
            <button
              onClick={togglePopup}
              className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
            >
              <AiOutlinePlus className="inline-block mr-2" />
              <span>Assign Vendor</span>
            </button>

            {showPopup && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                <div className="bg-white rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
                  <div className="p-6 overflow-y-auto flex-1">
                    <div className="flex items-center justify-between my-3 w-full">
                      <div className="relative w-full">
                        <input
                          type="text"
                          value={searchTerm}
                          onChange={handleSearchChange}
                          placeholder="Search..."
                          className={`${styles.inputText} pl-10 py-3 rounded-md text-gray-800 focus:outline-none w-[50%]`}
                        />
                        <MdOutlineSearch
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                          size={24}
                        />
                      </div>

                      <button
                        onClick={togglePopup}
                        className="ml-3 text-gray-500 hover:text-gray-700 transition-colors"
                      >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>

                
{popupLoading ? (
  <div className="flex justify-center items-center py-10">
    <LoadingComponent />
  </div>
) : (
  <DataTable
    headers={popupTableHeaders}
    data={assignablePaginated}
    headerKeyMap={popupHeaderKeyMap}
    customRenderers={{
      id: (vendorId) => (
        <button
          onClick={() => handleAssignVendor(vendorId)}
          className={`${styles.buttonText} ${styles.buttonSmall} px-4 py-2`}
        >
          Assign
        </button>
      ),
    }}
  />
)}


                    <div className="flex justify-between mt-5 items-center">
                      <div className="text-gray-800">
                        <strong>Total Records : {assignableVendors.length}</strong>
                      </div>
                      <Pagination
                        totalPages={Math.ceil(assignableVendors.length / recordsPerPage)}
                        currentPage={currentPage}
                        onPageChange={setCurrentPage}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="overflow-x-auto py-5">
            <DataTable
              headers={tableHeaders}
              data={paginated}
              headerKeyMap={headerKeyMap}
              customRenderers={customRenderers}
            />
          </div>
          <div className="flex justify-between mt-5 items-center">
            <div className="text-gray-800">
              <strong>Total Records : {filtered.length}</strong>
            </div>
            <Pagination
              totalPages={totalPages}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>

          {showAlertPopup && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
              <AlertPopUp
                imageUrl="/images/examination.gif"
                headingText={`Are you sure you want to unlink this \"${selectedVendor?.vendorName}\" vendor?`}
                button1Text="No"
                button2Text="Yes"
                isVisible={showAlertPopup}
                onClose={(action) => {
                  if (action === "trigger") {
                    console.log("Unlinking vendor:", selectedVendor?.id);
                  }
                  setShowAlertPopup(false);
                }}
              />
            </div>
          )}
        </>
      )}
      {showNotification && <NotificationPopup {...notificationData} />}
    </div>
  );
}
