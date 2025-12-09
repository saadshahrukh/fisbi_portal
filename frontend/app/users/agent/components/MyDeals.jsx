import React, { useState, useEffect, useCallback } from "react";
import styles from "@/app/styles/styles";
import { DataTable, Pagination } from "@/app/components/Tables";
import { MdOutlineSearch } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import Service from "@/app/lib/services/api.services";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";
import { decryptData } from "@/app/lib/services/crypto";
import { NotificationPopup } from "@/app/shared/components/Popups";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useRouter } from "next/navigation";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";

export const MyDeals = ({ userData: initialUserData }) => {
  const [userData, setUserData] = useState(initialUserData || {});
  const [loading, setLoading] = useState(true);
  const [deals, setDeals] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const services = new Service();
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const userId = userData._id;
  const role = userData.user_type;
  console.log(role);

  const { showNotificationPopup } = useNotification();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await services.get(
          `user/get-user-deals/${userId}/${role}`
        );
        if (result?.status) {
          setDeals(result?.deals || []);
          showNotificationPopup(
            NotificationHelper.dataSuccess.title,
            result?.message || NotificationHelper.dataSuccess.description,
            NotificationHelper.dataSuccess.color,
            NotificationHelper.dataSuccess.iconType
          );
        } else {
          throw new Error(
            result?.message || "Unable to fetch data at this time."
          );
        }
      } catch (error) {
        showNotificationPopup(
          NotificationHelper.dataLoadError.title,
          error.message || NotificationHelper.dataLoadError.description,
          NotificationHelper.dataLoadError.color,
          NotificationHelper.dataLoadError.iconType
        );
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId, role]);

  const handleSearchChange = (e) => setSearchTerm(e.target.value.toLowerCase());

  const formatDate = (date) => {
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, "0"); // Months are 0-based
    const day = String(d.getDate()).padStart(2, "0");
    const year = d.getFullYear();
    return `${month}/${day}/${year}`;
  };

  // Map deals data to table rows
  const mapDealsToTableRows = (data) => {
    if (!data || data.length === 0) {
      return [];
    }
    return data.map((deal) => ({
      deal_id: deal.deal_id,
      property_id: deal.property_id?.property_generated_id,
      property_name: deal.property_id?.property_name,
      start_date: formatDate(deal.created_at),
      status: deal.status,
      listing_agent: `${deal.concierge_id?.first_name} ${deal.concierge_id?.last_name}`,
      actions: deal._id,
    }));
  }

  // Filter deals based on search term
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
  const { redirectToMilestone } = useRedirect();

  const handleViewDetails = (dealId) => redirectToMilestone(role, dealId);

  // Custom renderers for status and actions
  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full ${status === "active"
          ? "bg-green-100 text-green-500"
          : "bg-red-100 text-red-500"
          } capitalize`}
      >
        {status}
      </span>
    ),

    actions: (dealId) => (
      <div className="flex space-x-4">
        <FaEye
          className="text-gray-800 cursor-pointer"
          onClick={() => handleViewDetails(dealId)}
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
            {/* <div className="flex items-center mt-2.5 relative w-full md:w-1/3">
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
            </div> */}
          </div>
          <div className="overflow-x-auto">
            <DataTable
              headers={[
                "Deal ID",
                "Property ID",
                "Property Name",
                "Start Date",
                "Status",
                "Listing Agent",
                "Actions",
              ]}
              data={paginatedData}
              headerKeyMap={{
                "Deal ID": "deal_id",
                "Property ID": "property_id",
                "Property Name": "property_name",
                "Start Date": "start_date",
                Status: "status",
                "Listing Agent": "listing_agent",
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
    </div>
  );
};
