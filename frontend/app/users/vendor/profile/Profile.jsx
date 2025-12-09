import React, { useState, useEffect, useCallback } from "react";
import Service from "@/app/lib/services/api.services";
import UserProfile from "../components/UserProfile";
import BasicInformationForm from "../components/BasicInformation";
import DetailedInformationForm from "../components/DetailedInformation";
import Ribbon from "@/app/shared/components/StatusRibbon";
import DynamicTabs from "@/app/components/DynamicTab";
import Collaboration from "@/app/users/vendor/components/Collaboration";
import AssignedBuyers from "@/app/users/vendor/components/AssignedBuyer";
import Timeline from "@/app/shared/components/Timeline";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useRouter } from "next/navigation";

const service = new Service();

const getLocalStorageId = () => localStorage.getItem("id");

export default function Profile({ userId }) {

  const router = useRouter();

  const { showNotificationPopup } = useNotification();

  const initialUserData = {
    _id: getLocalStorageId(),
    first_name: "",
    last_name: "",
    experience: "",
    phone_number: "",
    email: "",
    specialty: "",
    services_offered: "",
    company_name: "",
    company_title: "",
    office_address: "",
    // current_address: {

    // },
    street_address: "",
    neighborhood: "",
    city: "",
    state: "",
    zipcode: "",
    description: "",
    url: [],
  };

  const [userData, setUserData] = useState(initialUserData);
  const [formErrors, setFormErrors] = useState({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [activeTab, setActiveTab] = useState("Basic Information");
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");

  useEffect(() => {
    if (userId === "new") {
      setIsEditable(true);
      setUserData({
        first_name: "",
        last_name: "",
        email: "",
        experience: "",
        specialty: "",
        services_offered: "",
        company_name: "",
        company_title: "",
        office_address: "",
        // current_address: {

        // },
        street_address: "",
        neighborhood: "",
        city: "",
        state: "",
        zipcode: "",
        description: "",
        phone_number: "",
        profile_img: "",
        neighborhood: "",
        url: [],
        new: true,
      });
    } else {
      fetchUserData();
    }
  }, [userId]);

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

      const result = await service.get(`vendor/get-vendor?userId=${id}`);
      if (!result?.status) throw new Error(result.message);

      setUserData(result.vendor || initialUserData);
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
    console.log(userData)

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
        response = await service.post("vendor/create-vendor", newUserData);
      } else {
        response = await service.post("vendor/edit-vendor", userData);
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
        const fetchResponse = await service.get(`vendor/get-vendor-details-by-email/${userData.email}`);
        if (!fetchResponse.status) throw new Error("Failed to fetch new vendor details.");
        router.push(`/users/vendor/profile?id=${fetchResponse.user._id}`);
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

  const handleRefresh = () => { setAlertType("refresh"); setShowAlertPopup(true); };
  const handleEdit = useCallback(() => { setAlertType("edit"); setShowAlertPopup(true); }, []);
  const handleDelete = useCallback(() => { setAlertType("delete"); setShowAlertPopup(true); }, []);

  const performRefresh = async () => window.location.reload();
  const performDelete = async () => {
    try {
      const result = await service.post("vendor/delete-vendor", { id: userData._id, urlsToDelete: userData.url.filter(url => !socialLinksFields.some(f => f._id === url._id)) });
      if (result.status) router.push("/users/vendor");
      else throw new Error(result.message);
    } catch (error) {
      showNotificationPopup(
        NotificationHelper.deletionFailed.title,
        error.message || NotificationHelper.deletionFailed.description,
        NotificationHelper.deletionFailed.color,
        NotificationHelper.deletionFailed.iconType
      );
    }
  };

  // const handleInputChange = (e) => {
  //   const { name, value, type, checked } = e.target;
  //   if (type === "checkbox") {
  //     setUserData({ ...userData, [name]: checked });
  //   } else {
  //     setUserData({
  //       ...userData,
  //       [name]: name.includes(".")
  //         ? {
  //             ...userData[name.split(".")[0]],
  //             [name.split(".")[1]]: value,
  //           }
  //         : value,
  //     });
  //   }
  // };

  const tabChangeHandler = (tab) => setActiveTab(tab);
  const tabs = ["Basic Information", "Detailed Information", "Assigned Buyers", "Collaboration Requests", "Timeline"];

  return (
    <div className="flex flex-col w-full gap-5">
      <Ribbon
        handleSave={handleSubmit}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleRefresh={handleRefresh}
        isLoading={isLoading}
      />
      <UserProfile
        userData={userData}
        onChange={setUserData}
        formErrors={formErrors}
        isEditable={isEditable}
      />
      <DynamicTabs tabs={tabs} activeTab={activeTab} onTabChange={tabChangeHandler} />
      <div className="w-full bg-white rounded-lg shadow p-5">
        {activeTab === "Basic Information" && (
          <BasicInformationForm userData={userData} onChange={setUserData} formErrors={formErrors} isEditable={isEditable} />
        )}
        {activeTab === "Detailed Information" && (
          <DetailedInformationForm userData={userData} onChange={setUserData} formErrors={formErrors} isEdit     able={isEditable} />
        )}
        {activeTab === "Assigned Buyers" && <AssignedBuyers data={[]} />}
        {activeTab === "Collaboration Requests" && <Collaboration data={[]} />}
        {activeTab === "Timeline" && <Timeline data={[]} />}
      </div>
      {showAlertPopup && (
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
      )}
    </div>
  );
};