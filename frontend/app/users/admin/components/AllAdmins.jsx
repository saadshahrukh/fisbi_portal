"use client";

import React, { useEffect, useState } from "react";
import { AiOutlineEye, AiOutlineDelete } from "react-icons/ai";
import styles from "@/app/styles/styles";
import { DynamicDropdown } from "@/app/components/DynamicComponents";
import { DataTable, Pagination } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { MdOutlineSearch } from "react-icons/md";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { LoadingComponent } from "@/app/components/LoadingBar";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import { useRouter } from "next/navigation";

const services = new Service();

export const AdminsData = () => {

    const router = useRouter();
    const [showAlertPopup, setShowAlertPopup] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [userData, setUserData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [status, setStatus] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10;

    const { showNotificationPopup } = useNotification();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const result = await services.get("admin/get-all-admins");
                if (result?.status) {
                    showNotificationPopup(
                        NotificationHelper.dataSuccess.title,
                        NotificationHelper.dataSuccess.description,
                        NotificationHelper.dataSuccess.color,
                        NotificationHelper.dataSuccess.iconType
                    );
                    setUserData(result?.data);
                    setLoading(false);
                } else {
                    throw new Error(
                        result?.message || "Unable to load data at this time."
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
    }, []);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value.toLowerCase());
    };

    const handleStatusChange = (e) => {
        setStatus(e.target.value);
        setCurrentPage(1);
    };

    const tableHeaders = [
        "Full Name",
        "Contact Number",
        "Email Address",
        "User Role",
        "Status",
        "Actions",
    ];

    const headerKeyMap = {
        "Full Name": "fullName",
        "Contact Number": "contactNumber",
        "Email Address": "emailAddress",
        "User Role": "userType",
        Status: "status",
        Actions: "actions",
    };
    const mapUserDataToTableRows = (data) => {
        return data.map((user) => ({
            fullName: `${user.first_name || ""} ${user.last_name || ""}`.trim(),
            contactNumber: formatPhoneNumber(user.phone_number),
            emailAddress: user.email || "",
            userType:
                user.user_type && typeof user.user_type === "string"
                    ? user.user_type.charAt(0).toUpperCase() + user.user_type.slice(1)
                    : "",
            status: user.status,
            actions: user._id,
        }));

    };
    const sortableHeaders = ["Full Name"];

    const formatPhoneNumber = (phoneNumber) => {
        if (!phoneNumber) return "";
        const cleaned = phoneNumber.toString().replace(/\D/g, "");
        const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
        if (match) {
            return `(${match[1]}) ${match[2]}-${match[3]}`;
        }
        return phoneNumber.toString();
    };

    const filteredData = mapUserDataToTableRows(userData).filter((user) => {
        const matchesSearchTerm = Object.values(user).some((value) =>
            value.toString().toLowerCase().includes(searchTerm)
        );

        const matchesStatus =
            status === "all" || (user.status && user.status.toLowerCase() === status);

        return matchesSearchTerm && matchesStatus;
    });

    const totalPages = Math.ceil(filteredData.length / recordsPerPage);
    const paginatedData = filteredData.slice(
        (currentPage - 1) * recordsPerPage,
        currentPage * recordsPerPage
    );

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
        actions: (userId) => (
            <div className="flex space-x-4">
                <AiOutlineEye
                    className="text-blue-500 cursor-pointer"
                    onClick={() => handleViewDetails(userId)}
                    size={20}
                />
                <AiOutlineDelete
                    className="text-red-500 cursor-pointer"
                    onClick={() => handleDeleteAdmin(userId)}
                    size={20}
                />
            </div>
        ),
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const { redirectToProfile } = useRedirect();

    const handleViewDetails = (userId) => {
        const user = userData.find((user) => user._id === userId);
        if (user) {
            redirectToProfile("admin", user._id);
        }
    };

    const handleDeleteAdmin = (userId) => {
        setSelectedUserId(userId);
        setShowAlertPopup(true);
    };

    const confirmDelete = async () => {
        try {
            const result = await services.post("admin/delete-admin/", {
                id: selectedUserId,
            });

            if (result?.status) {
                setUserData((prevData) =>
                    prevData.filter((user) => user._id !== selectedUserId)
                );
                showNotificationPopup(
                    NotificationHelper.userDeleted.title,
                    NotificationHelper.userDeleted.description,
                    NotificationHelper.userDeleted.color,
                    NotificationHelper.userDeleted.iconType);
                router.push("/users/admin");
            } else {
                throw new Error(result?.message || "Failed to delete user.");
            }
        } catch (error) {
            showNotificationPopup(
                NotificationHelper.deletionFailed.title,
                error.message || NotificationHelper.deletionFailed.description,
                NotificationHelper.deletionFailed.color,
                NotificationHelper.deletionFailed.iconType
            );
        } finally {
            setShowAlertPopup(false);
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
            {showAlertPopup && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
                    <AlertPopup
                        imageUrl="/images/examination.gif"
                        headingText={`Are you sure you want to delete this record?`}
                        button1Text="No"
                        button2Text="Yes"
                        isVisible={showAlertPopup}
                        onClose={(action) => {
                            if (action === "trigger") {
                                confirmDelete();
                            }
                            setShowAlertPopup(false);
                        }}
                    />
                </div>
            )}
        </div>
    );
};