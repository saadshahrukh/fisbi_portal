import React, { useState, useEffect, Suspense, useCallback } from "react";
import Ribbon from "@/app/shared/components/StatusRibbon";
import DynamicTabs from "@/app/components/DynamicTab";
import Service from "@/app/lib/services/api.services";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { useRouter } from "next/navigation";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from "@/app/lib/utils/NotificationContext";

import UserProfile from "@/app/users/buyer/components/UserProfile";
import BasicInformationForm from "@/app/users/buyer/components/BasicInformation";
import DetailedInformationForm from "@/app/users/buyer/components/DetailedInformation";
import AssignedVendors from "@/app/users/buyer/components/AssignedVendor";
import { MyDeals } from "@/app/users/buyer/components/MyDeals";
import Attachments from "@/app/users/buyer/components/Attachments";
import Timeline from "@/app/shared/components/Timeline";

const service = new Service();

const getLocalStorageId = () => localStorage.getItem("id");

export default function Profile({ userId }) {
  const router = useRouter();

  const initialUserData = {
    // Basic Information
    _id: getLocalStorageId(),
    first_name: "",
    last_name: "",
    company_name: "",
    company_title: "",
    primary_contact_number: "",
    primary_email_address: "",

    // Current Address
    current_state: "",
    current_zipcode: "",
    current_city: "",
    current_neighborhood: "",
    current_street_address: "",
    // Permanent Address
    permanent_state: "",
    permanent_zipcode: "",
    permanent_city: "",
    permanent_neighborhood: "",
    permanent_street_address: "",
    // Mailing Address
    mailing_state: "",
    mailing_zipcode: "",
    mailing_city: "",
    mailing_neighborhood: "",
    mailing_street_address: "",

    use_current_for_permanent: false,
    use_current_for_mailing: false,
    // Detailed Information
    property_type: "",
    property_sub_type: "",
    range: "",
    preferred_state: "",
    preferred_city: "",
    preferred_neighborhood: "",
    buying_timeline: "",
    how_did_you_find_fsbi: "",
    secondary_email: "",
    secondary_phone_number: "",
    whatsapp_number: "",
    landline_number: "",
    fax_number: "",
    source_of_fund: {
      exchange_1031: false,
      all_cash: false,
      financing: false,
      other: false,
      description: "",
    },
    in_escrow: "",
    currently_selling_a_property: "",
    do_you_have_a_broker: "",
    ready_to_start_your_property_search: false,
    do_you_have_a_loan_officer: "",
    do_you_have_a_prequalification_letter: "",
    note: "",
    lender_first_name: "",
    lender_last_name: "",
    lender_phone_number: "",
    lender_email: "",
    lender_company_name: "",
    prequalificationLetter_file: null,
    attachment_id: "",
  };

  const handleEdit = useCallback(() => {
    setAlertType("edit");
    setShowAlertPopup(true);
  }, []);

  const handleDelete = useCallback(() => {
    setAlertType("delete");
    setShowAlertPopup(true);
  }, []);

  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");
  const [userData, setUserData] = useState(initialUserData);
  const [formErrors, setFormErrors] = useState({});
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("Basic Information");

  useEffect(() => {
    if (userId === "new") {
      setIsEditable(true);
      setUserData({ ...initialUserData, new: true });
    } else if (userId) {
      fetchUserData();
    }
  }, [userId]);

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

      const result = await service.get(`concierge/get-user/${id}`);
      if (!result?.status)
        throw new Error(result.message || "Failed to fetch data.");

      setUserData(result.user || initialUserData);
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
      errors.phone_number =
        "Phone number must be in US format (e.g., 415-555-1234).";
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

      const userPayload = {
        ...userData,
        ...(userId === "new" && { user_type: "buyer" }),
      };

      if (userId === "new") {
        const { _id, ...newUserData } = userPayload;

        const response = await service.post("user/create-user", newUserData);

        if (!response.status)
          throw new Error(response.message || "Failed to create profile.");

        showNotificationPopup(
          NotificationHelper.userCreated.title,
          NotificationHelper.userCreated.description,
          NotificationHelper.userCreated.color,
          NotificationHelper.userCreated.iconType
        );

        setIsEditable(false);
        const fetchResponse = await service.get(
          `user/get-user-details-by-email/${userData.email}`
        );
        if (
          !fetchResponse.status ||
          !fetchResponse.user ||
          !fetchResponse.user._id
        ) {
          throw new Error("Failed to fetch the new user's details.");
        }
        router.push(`/users/buyer/profile?id=${fetchResponse.user._id}`);
      } else {
        const response = await service.post("user/edit-user", userPayload);

        if (!response.status)
          throw new Error(response.message || "Failed to update profile.");

        showNotificationPopup(
          NotificationHelper.userUpdated.title,
          NotificationHelper.userUpdated.description,
          NotificationHelper.userUpdated.color,
          NotificationHelper.userUpdated.iconType
        );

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
    setAlertType("refresh");
    setShowAlertPopup(true);
  };

  const tabs = [
    "Basic Information",
    "Detailed Information",
    "My Deals",
    "Assigned Vendors",
    "Attachments",
    "Timeline",
  ];

  const performDelete = async () => {
    try {
      const result = await service.delete(`user/delete-user/${userData._id}`);

      if (result?.status) {
        showNotificationPopup(
          NotificationHelper.userDeleted.title,
          NotificationHelper.userDeleted.description,
          NotificationHelper.userDeleted.color,
          NotificationHelper.userDeleted.iconType
        );
        router.push("/users/seller");
      } else {
        throw new Error(result?.message || "Failed to delete seller.");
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

  return (
    <div className="flex flex-col w-full gap-5">
      <Ribbon
        handleSave={handleSubmit}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleRefresh={handleRefresh}
        isLoading={isLoading}
      />
      <Suspense fallback={<div>Loading...</div>}>
        <UserProfile
          userData={userData}
          onChange={setUserData}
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
        {activeTab === "Basic Information" && (
          <BasicInformationForm
            userData={userData}
            onChange={setUserData}
            formErrors={formErrors}
            isEditable={isEditable}
          />
        )}
        {activeTab === "Detailed Information" && (
          <DetailedInformationForm
            userData={userData}
            onChange={setUserData}
            formErrors={formErrors}
            isEditable={isEditable}
          />
        )}
        {activeTab === "Assigned Vendors" && (
          <AssignedVendors userId={userId} />
        )}
        {activeTab === "Attachments" && (
          <Attachments
            userData={userData}
            onChange={setUserData}
            formErrors={formErrors}
          />
        )}
        {activeTab === "My Deals" && <MyDeals userData={userData} />}
        {activeTab === "Timeline" && <Timeline data={[]} />}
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
}
