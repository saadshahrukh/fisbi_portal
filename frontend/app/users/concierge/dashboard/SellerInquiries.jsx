
// use my deals in seller inquiries for temporary 

import React, { useState, useEffect } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";
import { DataTable, Pagination } from "@/app/components/Tables";
import { MdOutlineSearch } from "react-icons/md";
import { AiOutlineEye, AiOutlineDelete } from "react-icons/ai";
import Service from "@/app/lib/services/api.services";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { decryptData } from "@/app/lib/services/crypto";
const AssignUser = () => {
  const userID = localStorage.getItem("id"); 
  const role = decryptData(localStorage.getItem("role"));
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const services = new Service();
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;

  // Fetch deals data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await services.get(
          `user/get-user-deals/${userID}/${role}`
        );
        if (result?.status) {
          setDeals(result?.deals || []);
          setNotification({
            title: "Data Successfully Loaded",
            description: "The list of deals has been successfully retrieved.",
            color: "border-green-400",
            iconType: "success",
          });
        } else {
          throw new Error(
            result?.message || "Unable to fetch data at this time."
          );
        }
      } catch (error) {
        setNotification({
          title: "Data Fetch Error",
          description:
            error.message || "There was an issue retrieving the data.",
          color: "border-red-400",
          iconType: "danger",
        });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userID, role]);

 
  const setNotification = (data) => {
    setNotificationData(data);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  
  const handleSearchChange = (e) => setSearchTerm(e.target.value.toLowerCase());

  const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, "0"); 
    const day = String(d.getDate()).padStart(2, "0");
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  };


  const mapDealsToTableRows = (data) =>
    data.map((deal) => ({
      deal_id: deal.deal_id,
      property_id: deal.property_id.property_generated_id,
      property_name: deal.property_id.property_name,
      start_date: formatDate(deal.created_at),
      status: deal.status,
      assigned_concierge: `${deal.concierge_id.first_name} ${deal.concierge_id.last_name}`,
      actions: deal._id,
    }));


  const filteredData = mapDealsToTableRows(deals).filter((deal) =>
    Object.values(deal).some((value) =>
      value.toString().toLowerCase().includes(searchTerm)
    )
  );

  const totalPages = Math.ceil(filteredData.length / recordsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const {redirectToMilestone} = useRedirect();
 
  const handleViewDetails = (dealId) => redirectToMilestone(role, dealId);

  
  const handleDeleteDeal = (dealId) => {
    const updatedDeals = deals.filter((deal) => deal.deal_id !== dealId);
    setDeals(updatedDeals);
    setNotification({
      title: "Deal Deleted",
      description: `Deal ID ${dealId} has been successfully deleted.`,
      color: "border-red-400",
      iconType: "delete",
    });
  };

 
  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${
          status === "active"
            ? "bg-green-100 text-green-500"
            : "bg-red-100 text-red-500"
        } capitalize`}
      >
        {status}
      </span>
    ),

    actions: (dealId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(dealId)}
          size={20}
        />
        <AiOutlineDelete
          className="text-red-500 cursor-pointer"
          onClick={() => handleDeleteDeal(dealId)}
          size={20}
        />
      </div>
    ),
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
  };

  return (
    <div className="w-full bg-white rounded-lg shadow p-5">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
          <div className="flex justify-end items-center mb-4">
            <div className="flex items-center mt-2.5 relative w-full md:w-1/3">
              <input
                type="text"
                value={searchTerm}
                onChange={handleSearchChange}
                placeholder="Search..."
                className={`${styles.inputText} pl-10 py-3 rounded-md text-gray-400 focus:outline-none w-full`}
              />
              <MdOutlineSearch
                className="absolute left-3 text-gray-400"
                size={18}
              />
            </div>
          </div>
          <div className="overflow-x-auto">
            <DataTable
              headers={[
                "Deal ID",
                "Property ID",
                "Property Name",
                "Start Date",
                "Status",
                "Assigned Concierge",
                "Actions",
              ]}
              data={paginatedData}
              headerKeyMap={{
                "Deal ID": "deal_id",
                "Property ID": "property_id",
                "Property Name": "property_name",
                "Start Date": "start_date",
                Status: "status",
                "Assigned Concierge": "assigned_concierge",
                Actions: "actions",
              }}
              sortableHeaders={["Property Name", "Start Date"]}
              customRenderers={customRenderers}
            />
          </div>
          <div className="flex justify-between mt-5 items-end">
            <div className="text-gray-600">
              <strong>Total Records:</strong> {filteredData.length}
            </div>
            <Pagination
              totalPages={totalPages}
              currentPage={currentPage}
              onPageChange={handlePageChange}
            />
          </div>
        </>
      )}
      {showNotification && (
        <NotificationPopup
          title={notificationData.title}
          description={notificationData.description}
          color={notificationData.color}
          iconType={notificationData.iconType}
        />
      )}
    </div>
  );
};

export default AssignUser;


// import React, { use, useEffect, useState } from "react";
// import { NotificationPopup } from "@/app/shared/components/Popups";
// import { DataTable } from "@/app/components/Tables";
// import Service from "@/app/lib/services/api.services";
// import { AiOutlineEye } from "react-icons/ai";
// import { useRedirect } from "@/app/lib/utils/Redirect";

// import { LoadingComponent } from "@/app/components/LoadingBar";
// const services = new Service();

// const AssignUser = (userId) => {
//   const [userData, setUserData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [showNotification, setShowNotification] = useState(false);
//   const [notificationData, setNotificationData] = useState({
//     title: "",
//     description: "",
//     color: "",
//     iconType: "",
//   });
//   const [searchTerm, setSearchTerm] = useState("");
//   const [status, setStatus] = useState("all");

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const result = await services.get(
//           `concierge/get-conierge-pending-seller?id=${userId}&page=1&limit=1`
//         );
//         console.log("User ID :::::", userId);
//         console.log("Table :::::", result);
//         if (result?.status) {
//           setNotificationData({
//             title: "Data Successfully Retrieved",
//             description: "The list of sellers has been successfully loaded.",
//             color: "border-green-400",
//             iconType: "success",
//           });
//           setUserData(result?.agent);
//         } else {
//           throw new Error(
//             result?.message || "Unable to load data at the moment."
//           );
//         }
//       } catch (error) {
//         setNotificationData({
//           title: "Error Retrieving Data",
//           description:
//             error.message ||
//             "There was an issue loading the data. Please try again later.",
//           color: "border-red-400",
//           iconType: "danger",
//         });
//       } finally {
//         setShowNotification(true);
//         setTimeout(() => setShowNotification(false), 3000);
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, []);

//   const tableHeaders = [
//     "Full Name",
//     "Role",
//     "City",
//     "Contact Number",
//     "Email Address",
//     "Status",
//     "Actions",
//   ];

//   const headerKeyMap = {
//     "Full Name": "fullName",
//     Role: "userType",
//     City: "city",
//     "Contact Number": "contactNumber",
//     "Email Address": "emailAddress",
//     Status: "status",
//     Actions: "actions",
//   };

//   const sortableHeaders = ["Full Name", "City"];

//   const formatPhoneNumber = (phoneNumber) => {
//     if (!phoneNumber) return "";
//     const cleaned = phoneNumber.toString().replace(/\D/g, "");
//     const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
//     if (match) {
//       return `(${match[1]}) ${match[2]}-${match[3]}`;
//     }
//     return phoneNumber.toString();
//   };

//   // Map user data to table rows
//   const mapUserDataToTableRows = (data) => {
//     return data.map((user) => ({
//       fullName: `${user.first_name} ${user.last_name}`,
//       city:
//         user.current_city_with_state || user.permanent_city_with_state || "",
//       contactNumber: formatPhoneNumber(user.phone_number),
//       emailAddress: user.email,
//       actions: user._id,
//     }));
//   };

//   const filteredData = mapUserDataToTableRows(userData).filter((user) => {
//     const matchesSearchTerm = Object.values(user).some((value) =>
//       value.toString().toLowerCase().includes(searchTerm)
//     );
//     const matchesStatus =
//       status === "all" || user.status.toLowerCase() === status;
//     return matchesSearchTerm && matchesStatus;
//   });

//   const customRenderers = {
//     status: (status) => (
//       <span
//         className={`px-3 py-1 rounded-full ${
//           status === "active"
//             ? "bg-green-100 text-green-500"
//             : "bg-red-100 text-red-500"
//         } capitalize`}
//       >
//         {status}
//       </span>
//     ),
//     actions: (userId) => (
//       <div className="flex space-x-4">
//         <AiOutlineEye
//           className="text-blue-500 cursor-pointer"
//           onClick={() => handleViewDetails(userId)}
//           size={20}
//         />
//       </div>
//     ),
//   };

// const redirectToProfile = useRedirect();

//   const handleViewDetails = (userId) => {
//     const user = userData.find((user) => user._id === userId);
//     if (user) {
//       redirectToProfile(user.type, user._id);
//     }
//   };

//   return (
//     <div className="w-full bg-white rounded-lg shadow">
//       {loading ? (
//         <LoadingComponent />
//       ) : (
//         <>
//           <div className="overflow-x-auto">
//             <DataTable
//               headers={tableHeaders}
//               data={filteredData}
//               headerKeyMap={headerKeyMap}
//               sortableHeaders={sortableHeaders}
//               customRenderers={customRenderers}
//             />
//           </div>
//         </>
//       )}
//       {showNotification && (
//         <NotificationPopup
//           title={notificationData.title}
//           description={notificationData.description}
//           color={notificationData.color}
//           iconType={notificationData.iconType}
//         />
//       )}
//     </div>
//   );
// };
// export default AssignUser;

