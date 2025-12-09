import React, { useState, useEffect, useCallback, Suspense, useMemo, lazy } from "react";
import Ribbon from "@/app/shared/components/StatusRibbon";
import DynamicTabs from "@/app/components/DynamicTab";
import Service from "@/app/lib/services/api.services";
import { NotificationPopup } from "@/app/shared/components/Popups";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useRouter } from "next/navigation";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import Timeline from "@/app/shared/components/Timeline";

import { MyDeals } from "@/app/users/agent/components/MyDeals";
const UserProfile = lazy(() => import("@/app/users/agent/components/UserProfile"));
const BasicInformation = lazy(() => import("@/app/users/agent/components/BasicInformation"));
const Certifications = lazy(() => import("@/app/users/agent/components/Certifications"));
const SocialLinks = lazy(() => import("@/app/users/agent/components/SocialLinks"));
const AssignUser = lazy(() => import("@/app/users/agent/components/AssignUsers"));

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
    experience: "",
    profile_img: "",
    state_license_number: "",
    credential_expiration_date: "",
    url: [
      {
        name: "",
        link: "",
      },
    ],
    state: "",
    city: "",
    zipcode: "",
    neighborhood: "",
    street_address: "",
    msa: [
      {
        state: "",
        neighborhood: "",
      },
    ],
    skills: "",
    preferred_contact_timing: [],
    certifications: [
      {
        name: "",
        file: "",
        expiryDate: "",
      },
    ],
    time_zone: "",
  };


  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");
  const [userData, setUserData] = useState(initialUserData);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("Basic Information");
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

  const { showNotificationPopup } = useNotification();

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

      const result = await service.get(`agent/get-agent?userId=${id}`);
      if (!result?.status) throw new Error(result.message || "Failed to fetch data.");

      setUserData(result.agent || initialUserData);
      showNotificationPopup(
        NotificationHelper.dataSuccess.title,
        result?.message || NotificationHelper.dataSuccess.description,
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

  const handleInputChange = (updatedData) => {
    setUserData((prevData) => ({
      ...prevData,
      ...updatedData,
    }));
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

      const formData = new FormData();
      const userDataCopy = { ...userData };
      if (userId === "new") {
        delete userDataCopy._id;
      }

      if (userDataCopy.certifications) {
        userDataCopy.certifications.forEach((cert, index) => {
          if (cert.name) formData.append(`certifications[${index}][name]`, cert.name);
          if (cert.file) formData.append(`certifications[${index}][file]`, cert.file);
          if (cert.expiryDate) formData.append(`certifications[${index}][expiryDate]`, cert.expiryDate);
        });
        delete userDataCopy.certifications; // Remove certifications from the user data to avoid duplication
      }

      // Append the rest of the user data
      // Object.entries(userDataCopy).forEach(([key, value]) => {
      //   if (key === "_id") return;

      //   // If the value is an array (e.g., multiple fields of the same type)
      //   if (Array.isArray(value)) {
      //     value.forEach((item, index) => {
      //       if (typeof item === "object") {
      //         Object.entries(item).forEach(([subKey, subValue]) => {
      //           formData.append(`${key}[${index}][${subKey}]`, subValue);
      //         });
      //       } else {
      //         formData.append(`${key}[${index}]`, item);
      //       }
      //     });
      //   }
      //   // Handle File object
      //   else if (value instanceof File) {
      //     formData.append(key, value);
      //   }
      //   // If it's an object (e.g., nested fields)
      //   else if (typeof value === "object") {
      //     Object.entries(value).forEach(([subKey, subValue]) => {
      //       formData.append(`${key}[${subKey}]`, subValue);
      //     });
      //   } else {
      //     formData.append(key, value);
      //   }
      // });

      Object.entries(userDataCopy).forEach(([key, value]) => {
        // Only skip _id for new users
        if (key === "_id" && userId === "new") return;

        if (Array.isArray(value)) {
          value.forEach((item, index) => {
            if (typeof item === "object") {
              Object.entries(item).forEach(([subKey, subValue]) => {
                formData.append(`${key}[${index}][${subKey}]`, subValue);
              });
            } else {
              formData.append(`${key}[${index}]`, item);
            }
          });
        } else if (value instanceof File) {
          formData.append(key, value);
        } else if (typeof value === "object" && value !== null) {
          Object.entries(value).forEach(([subKey, subValue]) => {
            formData.append(`${key}[${subKey}]`, subValue);
          });
        } else {
          formData.append(key, value);
        }
      });


      let response;
      if (userId === "new") {
        const { _id, ...newUserData } = userData;  // Exclude _id for new user creation
        response = await service.post("agent/create-agent", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        response = await service.post("agent/update-agent", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      if (!response.status) throw new Error(response.message || "Failed to save profile.");

      showNotificationPopup(
        userId === "new" ? NotificationHelper.userCreated.title : NotificationHelper.userUpdated.title,
        userId === "new"
          ? NotificationHelper.userCreated.description
          : NotificationHelper.userUpdated.description,
        userId === "new"
          ? NotificationHelper.userCreated.color
          : NotificationHelper.userUpdated.color,
        userId === "new"
          ? NotificationHelper.userCreated.iconType
          : NotificationHelper.userUpdated.iconType
      );

      if (userId === "new") {
        setIsEditable(false);
        const fetchResponse = await service.get(`agent/get-agent?email=${userData.email}`);
        if (!fetchResponse.status || !fetchResponse.agent || !fetchResponse.agent._id) {
          throw new Error("Failed to fetch the new user's details.");
        }
        router.push(`/users/agent/profile?id=${fetchResponse.agent._id}`);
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
      const result = await service.delete(`/agent/delete-agent/${userData._id}`);

      if (result?.status) {
        showNotificationPopup(
          NotificationHelper.userDeleted.title,
          NotificationHelper.userDeleted.description,
          NotificationHelper.userDeleted.color,
          NotificationHelper.userDeleted.iconType);
        router.push("/users/agent");
      } else {
        throw new Error(result?.message || "Failed to delete admin.");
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
  const tabs = [
    "Basic Information",
    "Certifications",
    "Social Links",
    "Assign User",
    "My Deals",
    "Timeline"
  ];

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
        <Suspense fallback={<div>Loading...</div>}>
          {activeTab === "Basic Information" && (
            <BasicInformation
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors}
              isEditable={isEditable}
              isEmailEditable={userId === "new"} 
            />
          )}
          {activeTab === "Certifications" && (
            <Certifications
              userData={userData}
              onChange={handleUserDataChange}
              isEditable={isEditable}
              formErrors={formErrors}
            />
          )}
          {activeTab === "Social Links" && (
            <SocialLinks
              userData={userData}
              onChange={handleUserDataChange}
              isEditable={isEditable}
              formErrors={formErrors}
            />
          )}
          {activeTab === "Assign User" && (
            <AssignUser
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors}
              isEditable={isEditable}
            />
          )}
          {activeTab === "My Deals" && (
            <MyDeals
              userData={userData}
              onChange={handleUserDataChange}
              formErrors={formErrors}
              isEditable={isEditable}
            />
          )}
          {activeTab === "Timeline" && <Timeline data={[]} />}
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