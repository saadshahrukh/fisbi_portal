import React, { useEffect, useState, useMemo } from "react";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { DynamicDropdown } from "@/app/components/DynamicComponents";
import { DataTable, Pagination } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { AiOutlineEye, AiOutlineDelete } from "react-icons/ai";
// import { useRedirect } from "@/app/lib/utils/redirect";
import { MdOutlineSearch } from "react-icons/md";
import styles from "@/app/styles/styles";
import { LoadingComponent } from "@/app/components/LoadingBar";

const services = new Service();

export const PropertyData = () => {
  const [propertyData, setPropertyData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [status, setStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 10;
  const [totalCount, setTotalCount] = useState(0);

  const fetchProperties = async (page = 1) => {
    try {
      const projection = {
        _id: 1,
        property_name: 1,
        property_owner: 1,
        uploaded_by: 1,
        status: 1,
        city: 1,
        price: 1,
        user_id: 1
      };
      const serializeObject = (obj) => encodeURIComponent(JSON.stringify(obj));

      const result = await services.get(
        `/global/get-properties?page=${page}&limit=${recordsPerPage}&projection=${serializeObject(
          projection
        )}`
      );

      setTotalCount(result?.totalCount || 0);

      if (result?.status) {
        setNotificationData({
          title: "Data Successfully Retrieved",
          description: "The list of properties has been successfully loaded.",
          color: "border-green-400",
          iconType: "success",
        });
        setPropertyData(result?.properties || []);
      } else {
        throw new Error(
          result?.message || "Unable to load data at the moment."
        );
      }
    } catch (error) {
      setNotificationData({
        title: "Error Retrieving Data",
        description:
          error.message ||
          "There was an issue loading the data. Please try again later.",
        color: "border-red-400",
        iconType: "danger",
      });
    } finally {
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties(currentPage);
  }, [currentPage]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value.toLowerCase());
  };

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setCurrentPage(1); // Reset to page 1 when status changes
  };

  const formatPrice = (price) => {
    if (isNaN(price)) return "$0.00"; // Sanitize non-numeric values
    const priceString = price.toFixed(2).toString();
    const parts = priceString.split(".");
    const integerPart = parts[0]
      .split("")
      .reverse()
      .map((digit, index) =>
        index > 0 && index % 3 === 0 ? `${digit},` : digit
      )
      .reverse()
      .join("");
    return `$${integerPart}.${parts[1]}`;
  };

  const mapPropertyDataToTableRows = (data) => {
    if (!data || data.length === 0) return [];
    return data.map((property) => ({
      propertyName: property.property_name || "----",
      city: property.city || "----",
      owner: property.property_owner || "----",
      uploadedBy: property.uploaded_by?.name || "----",
      status: property.status || "----",
      price: formatPrice(property.price) || "----",
      actions: { property_id: property?._id, user_id: property?.user_id },  // Yahan `property_generated_id` ki jagah `_id` use karni
    }));
  };

  const filteredData = useMemo(() => {
    return mapPropertyDataToTableRows(propertyData).filter((property) => {
      const matchesSearchTerm = Object.values(property).some((value) =>
        value.toString().toLowerCase().includes(searchTerm)
      );
      const matchesStatus =
        status === "all" || property.status.toLowerCase() === status;
      return matchesSearchTerm && matchesStatus;
    });
  }, [propertyData, searchTerm, status]);

  const totalPages = totalCount ? Math.ceil(totalCount / recordsPerPage) : 0;
  const paginatedData = filteredData.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  const tableHeaders = [
    "Property Name",
    "City",
    "Property Owner",
    "Listing Agent",
    "Status",
    "Price",
    "Actions",
  ];

  const headerKeyMap = {
    "Property Name": "propertyName",
    City: "city",
    "Property Owner": "owner",
    "Listing Agent": "uploadedBy",
    Status: "status",
    Price: "price",
    Actions: "actions",
  };

  const sortableHeaders = ["Property Name", "City", "Price"];

  const customRenderers = {
    status: (status) => (
      <span
        className={`px-3 py-1 rounded-full capitalize ${status.toLowerCase() === "active"
          ? "bg-green-100 text-green-500"
          : status.toLowerCase() === "inactive"
            ? "bg-red-100 text-red-500"
            : "bg-yellow-100 text-yellow-500"
          }`}
      >
        {status}
      </span>
    ),
    actions: (propertyId) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleViewDetails(propertyId)}
          size={20}
        />
        <AiOutlineDelete
          className="text-red-500 cursor-pointer"
          onClick={() => handleDeleteDeal(propertyId)}
          size={20}
        />
      </div>
    ),
  };

  const handleViewDetails = (propertyId) => {
    if (!propertyId.user_id || !propertyId.property_id) return console.log("ID not found", propertyId)
    window.location.href = `/users/seller/add-property?id=${propertyId.user_id}&propertyId=${propertyId.property_id}`;
  };

  const handleDeleteDeal = (propertyId) => {
    console.log(`Delete property with ID: ${propertyId}`);
  };

  const handlePageChange = (page) => {
    if (page !== currentPage) {
      setCurrentPage(page);
      fetchProperties(page);
    }
  };

  return (
    <div className="w-full bg-white rounded-lg shadow p-5">
      {loading ? (
        <LoadingComponent />
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <DynamicDropdown
              name="status"
              value={status}
              onChange={handleStatusChange}
              options={[
                { value: "all", label: "All" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
              width="w-full md:w-1/3"
            />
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
              headers={tableHeaders}
              data={paginatedData}
              headerKeyMap={headerKeyMap}
              sortableHeaders={sortableHeaders}
              customRenderers={customRenderers}
            />
          </div>
          <div className="flex justify-between mt-5 items-end">
            <div className="text-gray-600">
              <strong>Total Records:</strong> {totalCount}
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