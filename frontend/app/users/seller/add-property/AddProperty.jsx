import React, { useState, useEffect } from "react";
import PropertyInformationForm from "@/app/users/seller/components/PropertyInformation";
import LocationInformationForm from "@/app/users/seller/components/LocationInformation";
import FinancialInformationForm from "@/app/users/seller/components/FinancialInformation";
import SitePlanInformationForm from "@/app/users/seller/components/SitePlanInformation";
import AmenitiesForm from "@/app/users/seller/components/Amenities";
import UploadImageComponent from "@/app/users/seller/components/UploadImage";
import DynamicTabs from "@/app/components/DynamicTab";
import Ribbon from "@/app/shared/components/StatusRibbon";
import { NotificationPopup } from "@/app/shared/components/Popups";
import Service from "@/app/lib/services/api.services";
import { useRouter } from "next/navigation.js";
import ImageCarousel from "@/app/users/seller/components/ImageCarousel"

const services = new Service();

export default function AddProperty({ userId, propertyID }) {

  const [formData, setFormData] = useState({
    images: [],
    //Property Information
    property_name: "",
    property_owner: "",
    assigned_concierge: "",
    year_built: "",
    year_renovated: "",
    property_type: "Residential",
    property_sub_type: "",
    address: "",
    neighborhood: "",
    city: "",
    state: "",
    description: "",
    specifications: {
      bedrooms: "",
      bathrooms: "",
      lot_size: "",
      zoning: "",
      parking_spaces: "",
      access_to_roads: "",
      ownership_type: "",
    },
    number_of_units: "",
    number_of_stories: "",
    number_of_buildings: "",
    total_rentable_square_footage: "",
    parcel_numbers: "",
    acreage: "",
    tour_availability: "",
    reason_for_tour_unavailability: "",
    essential_utilities: {
      water: false,
      electricity: false,
      gas: false,
      garbage_disposal: false,
    },
    price: "",
    price_per_unit: "",
    price_per_square_foot: "",
    submarket_overview: "",
    market_overview: "",
    pro_forma_cap: "",
    terms: "",
    offering_concession: false,
    concession_description: "",
  });

  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false); 
  const [images, setImages] = useState([]);
  const [formErrors, setFormErrors] = useState({});
  const [activeTab, setActiveTab] = useState("Property Information");
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });

  function binaryStringToBlob(binaryString, mimeType) {
    const byteArray = new Uint8Array(binaryString.data);
    return new Blob([byteArray], { type: mimeType });
  }

  function blobToFile(blob, filename) {
    return new File([blob], filename, { type: blob.type });
  }
  async function convertImageIntoActualImage(file) {
    const blob = await binaryStringToBlob(file.data, file.contentType);
    return await blobToFile(blob, file.filename);
  }
  useEffect(() => {
    const fetchData = async () => {
      try {
        const userResult = await services.get(`user/get-name/${userId}`);
        console.log("User data fetched successfully:", userResult);
        formData.property_owner = `${userResult?.name?.first_name} ${userResult?.name?.last_name}`;
        setNotificationData({
          title: "Data Fetched Successfully",
          description:
            "User and property data have been successfully retrieved.",
          color: "border-green-400",
          iconType: "success",
        });
      } catch (err) {
        console.error("Error fetching data:", err);
        setNotificationData({
          title: "Data Fetch Failed",
          description:
            err.message ||
            "There was an issue retrieving the data. Please try again.",
          color: "border-red-400",
          iconType: "danger",
        });
      } finally {
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      }
    };
    const getPropertyDetails = async () => {
      try {
        const propertyResult = await services.get(`property/get-specific-property/${propertyID}`);
        // console.log("User data fetched successfully:", propertyResult);
        // formData.property_owner = `${userResult?.name?.first_name} ${userResult?.name?.last_name}`;
        if (propertyResult?.status) {
          let images = [];

          const propertyDetails = propertyResult?.property?.property_details_id;

          if (propertyDetails?.thumbnail?.data?.data) {
            const base64Thumbnail = await convertImageIntoActualImage(propertyDetails?.thumbnail)
            images.push(base64Thumbnail);
          }

          if (Array.isArray(propertyDetails?.images)) {
            const convertedImages = await Promise.all(
              propertyDetails.images.map(async (img) => {
                if (img?.data?.data) {
                  return await convertImageIntoActualImage(img);
                }
                return null;
              })
            );

            // Filter out null values after all promises are resolved
            images.push(...convertedImages.filter(Boolean));
          }
          let financial_information = [];
          let financial_information_details = [];
          let site_plan_information = [];
          let site_plan_information_details = [];
          if (Array.isArray(propertyDetails?.site_plan_information)) {
            const convertedImages = await Promise.all(
              propertyDetails.site_plan_information.map(async (img) => {
                if (img?.data?.data) {
                  return await convertImageIntoActualImage(img);
                }
                return null;
              })
            );

            const convertedDetails = await Promise.all(
              propertyDetails.site_plan_information.map(async (img) => {
                return {
                  name: img?.filename,
                  category: img?.category,
                  status: img?.status,
                  uploadDate: img?.uploadDate,
                  uploadedBy: img?.uploadedBy
                }
              })
            );
            site_plan_information_details.push(...convertedDetails)
            site_plan_information.push(...convertedImages.filter(Boolean));
          }
          if (Array.isArray(propertyDetails?.financial_information)) {
            const convertedImages = await Promise.all(
              propertyDetails.financial_information.map(async (img) => {
                if (img?.data?.data) {
                  return await convertImageIntoActualImage(img);
                }
                return null;
              })
            );
            const convertedDetails = await Promise.all(
              propertyDetails.financial_information.map(async (img) => {
                return {
                  name: img?.filename,
                  category: img?.category,
                  status: img?.status,
                  uploadDate: img?.uploadDate,
                  uploadedBy: img?.uploadedBy
                }
              })
            );
            financial_information_details.push(...convertedDetails)
            financial_information.push(...convertedImages.filter(Boolean));
          }

          setImages(images)
          let amentiesOld = propertyResult?.property?.amenties?.map(amen => {
            return {
              id: amen?.name.toLowerCase().split(" ").join("-"),
              name: amen?.name,
              value: amen?.value
            }
          })
          const year_built = new Date(propertyResult?.property?.year_built).getFullYear();
          const year_renovated = new Date(propertyResult?.property?.year_renovated).getFullYear();

          let reStructureObject = {
            ...propertyResult?.property,
            submarket_overview: propertyResult?.property?.location_information?.submarket_overview,
            market_overview: propertyResult?.property?.location_information?.market_overview,
            zipCode: propertyResult?.property?.zip_code,
            amentiesOld,
            year_built,
            year_renovated,
            financial_information,
            financial_information_details,
            site_plan_information,
            site_plan_information_details,
            property_details_id: propertyDetails?._id,
            images,
            // parcel_number: propertyResult?.property?.parcel_numbers
          }
          setFormData(reStructureObject)
        } else {
          setNotificationData({
            title: "Data Fetch Failed",
            description:
              result.message ||
              "There was an issue retrieving the data. Please try again.",
            color: "border-red-400",
            iconType: "danger",
          });
        }
        setNotificationData({
          title: "Data Fetched Successfully",
          description:
            "User and property data have been successfully retrieved.",
          color: "border-green-400",
          iconType: "success",
        });
      } catch (err) {
        console.error("Error fetching data:", err);
        setNotificationData({
          title: "Data Fetch Failed",
          description:
            err.message ||
            "There was an issue retrieving the data. Please try again.",
          color: "border-red-400",
          iconType: "danger",
        });
      } finally {
        setShowNotification(true);
        setTimeout(() => setShowNotification(false), 3000);
      }
    };
    if (propertyID) {
      getPropertyDetails()
    }
    fetchData();
  }, [userId]);

  const handleInputChange = (newFormData) => {
    setFormData((prev) => ({ ...prev, ...newFormData }));
  };

  const validateForm = () => {
    const errors = {};
    const requiredFields = [
      // "property_name",
      // "property_owner",
      // "year_built",
      // "year_renovated",
      // "property_type",
      // "property_sub_type",
      // "state",
      // "zipCode",
      // "city",
      // "neighborhood",
      // "street_address",
      // "tour_availability",
      // "price",
      // "number_of_units",
      // "total_rentable_square_footage",
      // "parcel_numbers",
    ];

    requiredFields.forEach((field) => {
      if (!formData[field])
        errors[field] = `${field.replace(/_/g, " ")} is required`;
    });

    if (!/^\d+$/.test(formData.price))
      errors.price = "Price must be a valid number";
    if (!/^\d+$/.test(formData.number_of_units))
      errors.number_of_units = "Number of units must be a valid number";
    if (!/^\d+$/.test(formData.total_rentable_square_footage))
      errors.total_rentable_square_footage =
        "Total rentable square footage must be a valid number";

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    // if (formData.parcel_number) {
    //   setFormData({
    //     ...formData,
    //     parcel_numbers: formData.parcel_number
    //   })
    // }
    if (!formData?.amenties && formData?.amenties.length <= 0) {
      setFormData({
        ...formData,
        amenties: formData.amentiesOld
      })
    }
    console.log(formData)
    const newFormData = new FormData();
    const [thumbnail, ...restImages] = formData.images;

    newFormData.append("thumbnail", thumbnail);
    restImages.forEach((img) => newFormData.append("images", img));
    formData?.financial_information?.forEach((img, index) => {
      newFormData.append("financial_information", img);
    });
    formData?.site_plan_information?.forEach((img, index) => {
      newFormData.append("site_plan_information", img);
    });
    for (const [key, value] of Object.entries(formData)) {
      if (
        key !== "images" &&
        key !== "amenties" &&
        key !== "essential_utilities" &&
        key !== "site_plan_information" &&
        key !== "financial_information" &&
        key !== "financial_information_details" &&
        key !== "site_plan_information_details" &&
        key !== "specifications"
      ) {
        newFormData.append(key, value);
      }
      if (
        key === "amenties" ||
        key === "essential_utilities" ||
        key === "financial_information_details" ||
        key === "site_plan_information_details" ||
        key === "specifications"
      ) {

        // console.log(formData[key] !== "null")
        if (formData[key] !== "null" && formData[key] !== null) {
          // if (key === "parcel_number") {

          //   newFormData.append("parcel_numbers", JSON.stringify(value));
          // }
          newFormData.append(key, JSON.stringify(value));
        }
      }
    }
    if (!propertyID) {
      newFormData.append("user_id", userId);
    }
    try {
      let result;

      if (propertyID) {
        result = await services.post("user/update-property", newFormData);
      } else {
        result = await services.post("user/add-property", newFormData);
      }
      console.log("Property added successfully:", result);
      if (result.status) {
        setNotificationData({
          title: "Property Added",
          description:
            result?.message || "Your property has been successfully added.",
          color: "border-green-400",
          iconType: "success",
        });
        // Redirect after showing notification for 3 seconds
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
          router.push(`/users/seller/profile?id=${userId}`);
        }, 3000);
      } else {
        setNotificationData({
          title: "Addition Failed",
          description:
            result.message ||
            "There was an issue adding your property. Please try again.",
          color: "border-red-400",
          iconType: "danger",
        });
      }
    } catch (error) {
      console.error("Error adding property:", error);
      setNotificationData({
        title: "Addition Failed",
        description:
          error.message ||
          "There was an issue adding your property. Please try again.",
        color: "border-red-400",
        iconType: "danger",
      });
    } finally {
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    }
  };

  const tabChangeHandler = (tab) => {
    setActiveTab(tab);
  };

  const tabs = [
    "Property Information",
    "Location Information",
    "Financial Information",
    "Site Plan Information",
    "Amenities",
  ];

  return (
    <div className="flex flex-col gap-5">
      <Ribbon 
      handleSave={handleSubmit} 
      handleEdit={()=> setIsEditing(true)}
      />

      {isEditing ? (
        <UploadImageComponent
          images={images}
          setImages={setImages}
          formData={formData}
        />
      ) : (
        <ImageCarousel images={images.map((file) => URL.createObjectURL(file))} />
      )}

      <DynamicTabs
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={tabChangeHandler}
      />

      <div className="w-full bg-white rounded-lg shadow p-5">
        {activeTab === "Property Information" && (
          <PropertyInformationForm
          isEditing={isEditing}
            formData={formData}
            onChange={handleInputChange}
            formErrors={formErrors}
            setStates={setStates}
            setCities={setCities}
          />
        )}
        {activeTab === "Location Information" && (
          <LocationInformationForm
          isEditing={isEditing}
            formData={formData}
            onChange={handleInputChange}
            formErrors={formErrors}
          />
        )}
        {activeTab === "Financial Information" && (
          <FinancialInformationForm
          isEditing={isEditing}
            formData={formData}
            onChange={handleInputChange}
            formErrors={formErrors}
          />
        )}
        {activeTab === "Site Plan Information" && (
          <SitePlanInformationForm
          isEditing={isEditing}
            formData={formData}
            onChange={handleInputChange}
            formErrors={formErrors}
          />
        )}
        {activeTab === "Amenities" && (
          <AmenitiesForm
          isEditing={isEditing}
            formData={formData}
            onChange={handleInputChange}
            formErrors={formErrors}
          />
        )}
      </div>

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
}
