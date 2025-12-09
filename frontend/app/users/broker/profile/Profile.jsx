import React, { useState, useEffect, Suspense, lazy, useCallback } from "react";
import Ribbon from "@/app/shared/components/StatusRibbon";
import DynamicTabs from "@/app/components/DynamicTab";
import Service from "@/app/lib/services/api.services";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useRouter } from "next/navigation";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import Timeline from "@/app/shared/components/Timeline";

import { MyDeals } from "@/app/users/broker/components/MyDeals";
const UserProfile = lazy(() => import("@/app/users/broker/components/UserProfile"));
const BasicInformationForm = lazy(() => import("@/app/users/broker/components/BasicInformation"));
const License = lazy(() => import("@/app/users/broker/components/License"));
const Certifications = lazy(() => import("@/app/users/broker/components/Certifications"));

const service = new Service();

const getLocalStorageId = () => localStorage.getItem("id");

export default function Profile({ userId }) {
  const router = useRouter();

  const initialUserData = {
    _id: getLocalStorageId(),
    first_name: "",
    last_name: "",
    phone_number: "",
    email: "",
    profile_img: "",
    company_name: "",
    state_license_number: "",
    credential_expiration_date: "",
    company_title: "",
    office_state: "",
    office_city: "",
    office_zipcode: "",
    office_neighborhood: "",
    office_street_address: "",
    office_city_with_state: "",
    Certifications: [
      {
        filename: "",
        contentType: "",
        size: "",
        data: "",
        category: "", // e.g., "Certificate" or "Diploma"
        status: "Not Verified", // default status
        uploadDate: "", // Date the certification was uploaded
        uploadedBy: "", // Who uploaded the document
      },
    ],
    preferred_contact_timing: [],
    license: [
      // Array of licenses
      {
        filename: "",  // e.g., "license.pdf"
        contentType: "",  // e.g., "application/pdf"
        size: "",  // Size of the file
        data: "",  // Store file as base64 or binary data
        category: "",  // e.g., "State License"
        status: "Not Verified",  // default status
        uploadDate: "",  // Date the license was uploaded
        uploadedBy: "",  // Who uploaded the license
      },
    ],
  };

  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");
  const [userData, setUserData] = useState(initialUserData);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("Basic Information");
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { showNotificationPopup } = useNotification();

  useEffect(() => {
    if (userId === "new") {
      setIsEditable(true);
      setUserData(initialUserData);
    } else if (userId) {
      fetchUserData();
    }
  }, [userId]);

  const handleUserDataChange = useCallback((updatedData) => {
    setUserData(prevData => {
      if (JSON.stringify(prevData) !== JSON.stringify(updatedData)) {
        return updatedData;
      }
      return prevData;
    });
  }, []);

  const fetchUserData = async () => {
    try {
      setIsLoading(true);
      const id = userId || getLocalStorageId();
      if (!id) {
        showNotificationPopup(
          NotificationHelper.userIdMissing.title,
          NotificationHelper.userIdMissing.description,
          NotificationHelper.userIdMissing.color,
          NotificationHelper.userIdMissing.iconType
        );
        setIsLoading(false);
        return;
      }

      const result = await service.get(`broker/get-broker?userId=${id}`);
      if (!result?.status) throw new Error(result.message || "Failed to fetch data.");

      setUserData(result.broker || initialUserData);
      showNotificationPopup(
        NotificationHelper.dataSuccess.title,
        NotificationHelper.dataSuccess.description,
        NotificationHelper.dataSuccess.color,
        NotificationHelper.dataSuccess.iconType
      );
    } catch (error) {
      showNotificationPopup(
        NotificationHelper.dataLoadError.title,
        error.message || NotificationHelper.dataLoadError.description,
        NotificationHelper.dataLoadError.color,
        NotificationHelper.dataLoadError.iconType
      );
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = () => {
    const errors = {};

    if (!userData.first_name?.trim()) {
      errors.first_name = "First name is required.";
    }

    if (!userData.last_name?.trim()) {
      errors.last_name = "Last name is required.";
    }

    if (!userData.email?.trim()) {
      errors.email = "Email is required.";
    } else if (!/^\S+@\S+\.\S+$/.test(userData.email)) {
      errors.email = "Email format is invalid.";
    }

    if (!userData.phone_number?.toString().trim()) {
      errors.phone_number = "Phone number is required.";
    } else if (
      !/^(\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}$/.test(userData.phone_number)
    ) {
      errors.phone_number = "Phone number must be in US format (e.g., 415-555-1234).";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };



  const handleSubmit = async () => {
    if (!validateForm()) {
      showNotificationPopup(
        NotificationHelper.validationFail.title,
        NotificationHelper.validationFail.description,
        NotificationHelper.validationFail.color,
        NotificationHelper.validationFail.iconType
      );
      return;
    }

    try {
      setIsLoading(true);
      let response;

      if (userId === "new") {
        const { _id, ...newUserData } = userData;
        response = await service.post("broker/edit-or-create-broker", newUserData);
      } else {
        response = await service.post("broker/edit-or-create-broker", userData);
      }

      if (!response.status) throw new Error(response.message || "Failed to save profile.");

      showNotificationPopup(
        userId === "new" ? NotificationHelper.userCreated.title : NotificationHelper.userUpdated.title,
        userId === "new"
          ? NotificationHelper.userCreated.description
          : NotificationHelper.userUpdated.description,
        NotificationHelper.userCreated.color,
        NotificationHelper.userCreated.iconType
      );

      if (userId === "new") {
        setIsEditable(false);
        const fetchResponse = await service.get(`broker/get-broker-details-by-email/${userData.email}`);
        if (!fetchResponse.status || !fetchResponse.user || !fetchResponse.user._id) {
          throw new Error("Failed to fetch the new user's details.");
        }
        router.push(`/users/broker/profile?id=${fetchResponse.user._id}`);
      } else {
        setIsEditable(false);
      }

    } catch (error) {
      showNotificationPopup(
        NotificationHelper.saveFail.title,
        error.message || NotificationHelper.saveFail.description,
        NotificationHelper.saveFail.color,
        NotificationHelper.saveFail.iconType
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = async () => {
    setAlertType("refresh")
    setShowAlertPopup(true);
  }

  const handleEdit = useCallback(() => {
    setAlertType("edit");
    setShowAlertPopup(true);
  }, []);

  const handleDelete = useCallback(() => {
    setAlertType("delete");
    setShowAlertPopup(true);
  }, []);

  const performDelete = async () => {
    try {
      const endpoint = '/broker/delete-broker/';
      const result = await service.post(endpoint, { id: userData._id });

      if (result?.status) {
        showNotificationPopup(
          NotificationHelper.userDeleted.title,
          NotificationHelper.userDeleted.description,
          NotificationHelper.userDeleted.color,
          NotificationHelper.userDeleted.iconType);
        router.push("/users/broker");
      } else {
        throw new Error(result?.message || "Failed to delete broker.");
      }
    } catch (error) {
      showNotificationPopup(
        NotificationHelper.deletionFailed.title,
        error.message || NotificationHelper.deletionFailed.description,
        NotificationHelper.deletionFailed.color,
        NotificationHelper.deletionFailed.iconType
      );
    }
  };

  const performRefresh = async () => {
    setIsLoading(true);
    try {
      //router.refresh();
      window.location.reload();
    } finally {
      setIsLoading(false);
    }
  };



  const tabs = ["Basic Information", "License", "Certifications", "My Deals", "Timeline"];

  return (
    <div className="flex flex-col w-full gap-5">
      <Ribbon
        handleSave={handleSubmit}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleRefresh={handleRefresh}
        isLoading={isLoading}
      />
      <Suspense fallback={<div className="animate-pulse text-gray-400">Loading...</div>}>
        <UserProfile
          key="user-profile"
          userData={userData}
          onChange={handleUserDataChange}
          formErrors={formErrors}
          isEditable={isEditable}
        />
      </Suspense>
      <DynamicTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <div className="w-full bg-white rounded-lg shadow p-5">
        <Suspense fallback={<div className="animate-pulse text-gray-400">Loading...</div>}>
          {activeTab === "Basic Information" && (
            <BasicInformationForm
              key="basic-info"
       userData={userData}
              userId={userId}
              onChange={handleUserDataChange}
              formErrors={formErrors}
              isEditable={isEditable}
            />
          )}
          {activeTab === "License" && (
            <License
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors}
            />
          )}
          {activeTab === "My Deals" && (
            <MyDeals
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors} />
          )}
          {activeTab === "Certifications" && (
            <Certifications
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors}
            />
          )}

          {activeTab === "Timeline" && <Timeline />}
        </Suspense>
      </div>
      {showAlertPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <AlertPopup
            imageUrl="/images/examination.gif"
            headingText={
              alertType === "edit"
                ? "Are you sure you want to edit this record?"
                : alertType === "delete"
                  ? "Are you sure you want to delete this record?"
                  : "You may lose unsaved data. Do you want to refresh the page?"
            }
            button1Text="No"
            button2Text="Yes"
            isVisible={showAlertPopup}
            onClose={(action) => {
              if (action === "trigger") {
                if (alertType === "edit") {
                  setIsEditable(true);
                } else if (alertType === "delete") {
                  performDelete();
                } else if (alertType === "refresh") {
                  performRefresh();
                }
              }
              setShowAlertPopup(false);
              setAlertType("");
            }}
          />
        </div>
      )}
    </div>
  );
};