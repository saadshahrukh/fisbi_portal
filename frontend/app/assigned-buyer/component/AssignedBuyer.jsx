"use client";

import React, { useEffect, useState } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { AiOutlineEye } from "react-icons/ai";
import AlertPopUp from "@/app/shared/components/AlertPopup";
import { useSearchParams } from 'next/navigation';
import { DataTable, Pagination } from "@/app/components/Tables";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { GoUnlink } from "react-icons/go";
import Service from '@/app/lib/services/api.services';
import NotificationHelper from '@/app/lib/utils/notifications';
import { useNotification } from '@/app/lib/utils/NotificationContext';



const service = new Service();

export default function AssignedBuyers({ data: overrideData = [] }) {
  // const dummyData = overrideData.length
  //   ? overrideData
  //   : [
  //       {
  //         id: "1",
  //         name: "Robert Jackson",
  //         city: "XYZ City",
  //         service: "Property Inspection",
  //         dateAssigned: "10/2/2024",
  //         dateCompleted: "10/2/2024",
  //       },
  //       {
  //         id: "2",
  //         name: "Taimur Khan",
  //         city: "XYZ City",
  //         service: "Property Inspection",
  //         dateAssigned: "10/2/2024",
  //         dateCompleted: "10/2/2024",
  //       },
  //       {
  //         id: "3",
  //         name: "Robert Jackson",
  //         city: "XYZ City",
  //         service: "Property Inspection",
  //         dateAssigned: "10/2/2024",
  //         dateCompleted: "10/2/2024",
  //       },
  //       {
  //         id: "4",
  //         name: "Robert Jackson",
  //         city: "XYZ City",
  //         service: "Property Inspection",
  //         dateAssigned: "10/2/2024",
  //         dateCompleted: "10/2/2024",
  //       },
  //     ].sort((a, b) => a.name.localeCompare(b.name));


  const searchParams = useSearchParams();
  const vendor_id = searchParams.get('id');
  const { showNotificationPopup } = useNotification();

  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [userData, setUserData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;




  // Fetch assigned buyers
  useEffect(() => {
    const fetchAssignedBuyers = async () => {
      try {
        if (!vendor_id) return;

        const payload = { 
          vendor_id: vendor_id,
          status: "approved"
        };

        const result = await service.post('vendor/get-request', payload);
        
        if (!result.status) throw new Error(result.message || 'Failed to load buyers');

        const mappedData = (result.data || []).map(item => ({
          id: item._id,
          name: `${item.buyer_id.first_name} ${item.buyer_id.last_name}`, // Full name
          city: item.buyer_id.current_city || item.buyer_id.mailing_city || "N/A", //for city
           service: item.buyer_id.company_title, //service not coming from backend
         dateAssigned: item.create_at 
          ? new Date(item.create_at).toLocaleDateString() 
          : "Pending",
        dateCompleted: item.update_at 
          ? new Date(item.update_at).toLocaleDateString()
          : "In Progress"
        }));

        setUserData(mappedData);
      } catch (err) {
        showNotificationPopup(
          NotificationHelper.dataLoadError.title,
          err.message || NotificationHelper.dataLoadError.description,
          NotificationHelper.dataLoadError.color,
          NotificationHelper.dataLoadError.iconType
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedBuyers();
  }, [vendor_id]);

  const handleSearchChange = (e) => setSearchTerm(e.target.value.toLowerCase());
  const handleStatusChange = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const tableHeaders = [
    "Full Name",
    "City",
    "Date Assigned",
    "Date Completed",
    "Actions"
  ];
  const headerKeyMap = {
    "Full Name": "name",
    City: "city",
    "Date Assigned": "dateAssigned",
    "Date Completed": "dateCompleted",
    Actions: "id",
  };


   const customRenderers = {
    id: (id) => (
      <div className="flex gap-4">
        <AiOutlineEye
          className="text-blue-600 cursor-pointer hover:text-blue-700"
          size={20}
          onClick={() => handleApprove(id)}
        />
        <GoUnlink
          className="text-red-600 cursor-pointer hover:text-red-700" 
          size={20}
          onClick={() => {
            const buyer = userData.find(b => b.id === id);
            setSelectedBuyer(buyer);
            setShowAlertPopup(true);
          }}
        />
      </div>
    )
  };
  
    const tableActions = [
      {
        label: "Approve",
        icon: AiOutlineEye,
        onClick: (vendorId) => handleApprove(vendorId),
      },
      {
        label: "Reject",
        icon: GoUnlink,
        onClick: (BuyerId) => {
          const vendor = userData.find(v => v.id === BuyerId);
          setSelectedVendor(vendor);
          setShowAlertPopup(true);
        },
      },
    ];

      // Filtering and pagination
  const filteredData = userData.filter(item =>
    Object.values(item).join(" ").toLowerCase().includes(searchTerm.toLowerCase())
  );
 

  const filtered = userData.filter((row) => {
    const matchSearch = Object.values(row)
      .join(" ")
      .toLowerCase()
      .includes(searchTerm);
    const matchStatus =
      statusFilter === "all" || row.status.toLowerCase() === statusFilter;
    return matchSearch && matchStatus;
  });
  const totalPages = Math.ceil(filtered.length / recordsPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );
  const paginatedData = filteredData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  return (
    <div className="w-full bg-white rounded-lg shadow p-5">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
         <div className="flex items-center justify-between ">
            {showAlertPopup && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                <AlertPopUp
                  imageUrl="/images/examination.gif"
                  headingText={`Unlink Buyer ${selectedBuyer?.name}?`}
                  button1Text="No"
                  button2Text="Yes"
                  isVisible={showAlertPopup}
                  onClose={(action) => {
                    if (action === "trigger") {
                      handleReject(selectedBuyer?.id);
                    }
                    setShowAlertPopup(false);
                  }}
                />
              </div>
            )}
          </div>
          
          <div className="overflow-x-auto ">
            <DataTable
              headers={tableHeaders}
              data={paginatedData}
              headerKeyMap={headerKeyMap}
              customRenderers={customRenderers}
            />
          </div>
          <div className="flex justify-between mt-5 items-center">
            <div className="text-gray-800">
              <strong>Total Records : {filtered.length} </strong>
            </div>
            <Pagination
              totalPages={totalPages}
              currentPage={currentPage}
              onPageChange={setCurrentPage}
            />
          </div>

          <div>
            <AlertPopUp />
          </div>
        </>
      )}
      {showNotification && <NotificationPopup {...notificationData} />}
    </div>
  );
}
