import React, { useState, useEffect, Suspense, useCallback } from "react";
import Link from "next/link";
import styles from "@/app/styles/styles";
import { AiOutlinePlus, AiOutlineDelete, AiOutlineEdit , AiOutlineEye } from "react-icons/ai";

import UserProfile from "@/app/users/seller/components/UserProfile";
import BasicInformationForm from "@/app/users/seller/components/BasicInformation";
import DetailedInformationForm from "@/app/users/seller/components/DetailedInformation";
import Attachments from "@/app/users/seller/components/Attachments";
import Ribbon from "@/app/shared/components/StatusRibbon";
import DynamicTabs from "@/app/components/DynamicTab";
import { DataTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";
import { LoadingComponent } from "@/app/components/LoadingBar";
import AlertPopup from "@/app/shared/components/AlertPopup";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { useRouter } from "next/navigation";
import { useNotification } from '@/app/lib/utils/NotificationContext';
import NotificationHelper from "@/app/lib/utils/notifications";
import Timeline from "@/app/shared/components/Timeline"

const service = new Service();

const getLocalStorageId = () => localStorage.getItem("id");

export default function Profile({ userId }) {

  const initialUserData = {
    _id: getLocalStorageId(),
    // Basic Information
    first_name: "",
    last_name: "",
    company_name: "",
    company_title: "",
    primary_contact_number: "",
    primary_email_address: "",
    //Current Address
    current_state: "",
    current_zipcode: "",
    current_city: "",
    current_neighborhood: "",
    current_street_address: "",
    current_city_with_state: "",
    //Permanet Address
    permanent_state: "",
    permanent_zipcode: "",
    permanent_city: "",
    permanent_neighborhood: "",
    permanent_street_address: "",
    permanent_city_with_state: "",
    //Mailing Address
    mailing_state: "",
    mailing_zipcode: "",
    mailing_city: "",
    mailing_neighborhood: "",
    mailing_street_address: "",
    mailing_city_with_state: "",

    use_current_for_permanent: false,
    use_current_for_mailing: false,
    // Detailed Information
    secondary_email: "",
    secondary_phone_number: "",
    whatsapp_number: "",
    landline_number: "",
    fax_number: "",
    notes: "",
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
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});
  const [userData, setUserData] = useState(initialUserData);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("Basic Information");
  const [properties, setProperties] = useState([]);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [isEditable, setIsEditable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [hasRecords, setHasRecords] = useState(false);
  const router = useRouter();



  function formatDate(date) {
    if (!date) return "N/A";
    const d = new Date(date);
    const year = d.getFullYear();
    const month = ("0" + (d.getMonth() + 1)).slice(-2);
    const day = ("0" + d.getDate()).slice(-2);
    return `${month}/${day}/${year}`;
  }

  useEffect(() => {
    if (userId === "new") {
      setIsEditable(true);
      setUserData({
        ...initialUserData,
        new: true
      });
    } else if (userId) {
      fetchUserData();
    }
  }, [userId]);

  useEffect(() => {
    if (showNotification) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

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
      if (!result?.status) throw new Error(result.message || "Failed to fetch user data.");

      setUserData(result?.user || initialUserData);
      showNotificationPopup(
        NotificationHelper.dataSuccess.title,
        NotificationHelper.dataSuccess.description,
        NotificationHelper.dataSuccess.color,
        NotificationHelper.dataSuccess.iconType
      );

      const propertyResponse = await service.get(`property/get-user-properties/${id}`);
      if (!propertyResponse?.status) throw new Error(propertyResponse.message || "Failed to fetch property data.");

      setProperties(propertyResponse?.properties || []);
      setHasRecords(true);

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


  const getNestedValue = (obj, path) => {
    return path.split(".").reduce((acc, key) => acc?.[key] ?? null, obj);
  };

  const capitalizeFieldName = (field) => {
    return field
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase());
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
        ...(userId === "new" && { user_type: "seller" }),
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

        if (userId === "new") {
          setIsEditable(false);
          const fetchResponse = await service.get(`user/get-user-details-by-email/${userData.email}`);
          if (!fetchResponse.status || !fetchResponse.user || !fetchResponse.user?._id) {
            throw new Error("Failed to fetch new seller's profile details.");
          }
          router.push(`/users/seller/profile?id=${fetchResponse.user._id}`);
        } else {
          setIsEditable(false);
        }
      } else {
        // Edit existing user
        const formData = new FormData();

        for (const key in userPayload) {
          const value = userPayload[key];
          if (value instanceof File) {
            formData.append(key, value);
          } else if (typeof value === "object" && value !== null) {
            formData.append(key, JSON.stringify(value));
          } else {
            formData.append(key, value);
          }
        }
        const response = await service.post("user/edit-user", formData);

        if (!response.status)
          throw new Error(response.message || "Failed to update profile.");

        showNotificationPopup(
          NotificationHelper.userUpdated.title,
          NotificationHelper.userUpdated.description,
          NotificationHelper.userUpdated.color,
          NotificationHelper.userUpdated.iconType
        );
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

  const tabChangeHandler = (tab) => {
    setActiveTab(tab);
  };

  const handleDeleteDocument = (index) => {
    setUploadedDocuments((prevDocuments) =>
      prevDocuments.filter((_, i) => i !== index)
    );
  };

  const handleAction = async (actionType, index) => {
    const propertyId = properties[index]?._id;
    const userId = properties[index]?.user_id;

    if (!propertyId) {
      console.error("Property ID not found for index:", index);
      return;
    }

    if (actionType === "edit") {
      window.location.href = `/users/seller/add-property?id=${userId}&propertyId=${propertyId}`;
    } else if (actionType === "delete") {
      const confirmDelete = window.confirm("Are you sure you want to delete this property?");
      if (!confirmDelete) return;

      try {
        const response = await service.delete(`property/delete-property/${propertyId}`);

        if (!response.status) {
          throw new Error(response.message || "Failed to delete property.");
        }
        showNotificationPopup(
          NotificationHelper.propertyDeleted.title,
          NotificationHelper.propertyDeleted.description,
          NotificationHelper.propertyDeleted.color,
          NotificationHelper.propertyDeleted.iconType
        );

        setProperties((prevProperties) =>
          prevProperties.filter((_, i) => i !== index)
        );
      } catch (error) {
        showNotificationPopup(
          NotificationHelper.deleteFail.title,
          error.message || NotificationHelper.deleteFail.description,
          NotificationHelper.deleteFail.color,
          NotificationHelper.deleteFail.iconType
        );
      }
    }
  };

  const tabs = ["Basic Information", "Detailed Information", "Attachments" , "Timeline"];

  const mapUserDataToTableRows = (data) => {
    return (
      data?.map((prop, index) => ({
        propertyName: prop.property_name ?? "----",
        uploadDate: prop.create_at ? formatDate(prop.create_at) : "N/A",
        uploadedBy: localStorage.getItem("username") ?? "Unknown",
        propertyOwner: prop.property_owner ?? "----",
        propertyType: prop.property_type ?? "----",
        actions: customRenderers.actions(prop._id, index),
      })) || []
    );
  };

  const headers = [
    "Property Name",
    "Upload Date",
    "Uploaded By",
    "Property Owner",
    "Property Type",
    "Actions",
  ];

  const headerKeyMap = {
    "Property Name": "propertyName",
    "Upload Date": "uploadDate",
    "Uploaded By": "uploadedBy",
    "Property Owner": "propertyOwner",
    "Property Type": "propertyType",
    Actions: "actions",
  };

  const customRenderers = {
    actions: (property_id, index) => (
      <div className="flex space-x-4">
        <AiOutlineEye
          className="text-blue-500 cursor-pointer"
          onClick={() => handleAction("edit", index)}
          size={20}
        />
        <AiOutlineDelete
          className="text-red-500 cursor-pointer"
          onClick={() => handleAction("delete", index)}
          size={20}
        />
      </div>
    ),
  };

  const tableData = mapUserDataToTableRows(properties);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
      // if (properties.length === 0) {
      //   debugger
      //   setHasRecords(false);
      // }
    }, 3000);

    return () => clearTimeout(timer);
  }, [properties]);

  if (isLoading) {
    return <LoadingComponent />;
  }

  const handleRefresh = async () => {
    setAlertType("refresh")
    setShowAlertPopup(true);
  }

  const performDelete = async () => {
    try {
      const result = await service.delete(`user/delete-user/${userData._id}`);

      if (result?.status) {
        showNotificationPopup(
          NotificationHelper.userDeleted.title,
          NotificationHelper.userDeleted.description,
          NotificationHelper.userDeleted.color,
          NotificationHelper.userDeleted.iconType);
        router.push("/users/seller");
      } else {
        throw new Error(result?.message || "Failed to delete seller.");
      }
    } catch (error) {
      showNotificationPopup(
        NotificationHelper.deletionFailed.title,
        error.message || NotificationHelper.deletionFailed.description,
        NotificationHelper.deletionFailed.color,
        NotificationHelper.deletionFailed.iconType);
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
        isLoading={isLoading} />
      <UserProfile
        userData={userData}
        onChange={setUserData}
        formErrors={formErrors}
        isEditable={isEditable}
      />
      <DynamicTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={tabChangeHandler}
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
        {activeTab === "Attachments" && (
          <Attachments
            userData={userData}
            onChange={setUserData}
            formErrors={formErrors}
          />
          
        )}
       {activeTab === "Timeline" && <Timeline data={[]} />}
      </div>
      <div className="w-full bg-white rounded-lg shadow p-12 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-5">
          <h5 className={`${styles.heading5} text-gray`}>Property</h5>
          <Link href={`/users/seller/add-property?id=${userId}`}>
            <button
              className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
            >
              <AiOutlinePlus className="inline-block mr-2" />
              <span>Add Property</span>
            </button>
          </Link>
        </div>

        {hasRecords ? (
          <div className="overflow-x-auto">
            <DataTable
              headers={headers}
              data={tableData}
              headerKeyMap={headerKeyMap}
              customRenderers={customRenderers}
            />
          </div>
        ) : (
          <div className="text-center text-gray-500">No properties found</div>
        )}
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