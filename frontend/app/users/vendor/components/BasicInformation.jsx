import React, { useState, useEffect } from "react";
import { FiPlus, FiTrash2 } from "react-icons/fi";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  DynamicDropdown,
  DynamicFields,
} from "@/app/components/DynamicComponents";
import Service from "@/app/lib/services/api.services.js";
import { UploadAttachmentPopup } from "@/app/shared/components/UploadAttachment";
import { AttachmentsTable } from "@/app/components/Tables";

const services = new Service();

const BasicInformationForm = ({
  userData: initialUserData,
  onChange,
  formErrors,
  isEditable,
}) => {
  const [userData, setUserData] = useState({ ...initialUserData });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [showPopup, setShowPopup] = useState(false);
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [dropdownOptions, setDropdownOptions] = useState(["Certificate"]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [isLoadingNeighborhood, setIsLoadingNeighborhood] = useState(false);
  const [Neighborhood, setNeighborhood] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    setUserData(initialUserData);
  }, [initialUserData]);

  const togglePopup = () => {
    setShowPopup(!showPopup);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target || {};

    let updatedData = { ...userData };

    if (name === "phone_number") {
      const formattedValue = formatPhoneNumberToNumber(value);
      updatedData[name] = formattedValue;
    } else if (name === "url") {
      updatedData["url"] = value;
    } else {
      updatedData[name] = value;
    }

    setUserData(updatedData);
    onChange(updatedData);
  };

  const formatPhoneNumberToText = (phoneNumber) => {
    if (!phoneNumber) return "";
    const cleaned = phoneNumber.toString().replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : cleaned;
  };
  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    const cleaned = phoneNumberText.replace(/\D/g, "");
    return cleaned;
  };
  const handleFilesUploaded = (filesWithMetadata) => {
    const formattedFiles = filesWithMetadata.map((file) => ({
      name: file.name,
      uploadDate: file.uploadedDate,
      uploadedBy: file.uploadedBy,
    }));

    // Combine with existing documents
    const newDocuments = [...uploadedDocuments, ...formattedFiles];
    setUploadedDocuments(newDocuments);

    // Update the formData with the new documents
    onChange({ ...userData, concierge_information: newDocuments });

    // Log the uploaded documents
    console.log("Uploaded Documents:", newDocuments);
  };

  const handleDeleteDocument = (index) => {
    const updatedDocuments = uploadedDocuments.filter((_, i) => i !== index);
    setUploadedDocuments(updatedDocuments);
    onChange({ ...formData, concierge_information: updatedDocuments });
  };

  const headers = ["Title", "Uploaded Date", "Uploaded By", "Actions"];
  const actions = [
    {
      icon: FiTrash2,
      onClick: (rowIndex) => handleDeleteDocument(rowIndex),
    },
  ];



  const handleFieldsChange = (formattedData = []) => {
    const urls = formattedData
      .filter(entry => entry?.name?.trim() && entry?.link?.trim())
      .map(({ name, link, _id }) => ({
        name: name.trim(),
        link: link.trim(),
        ...(!!_id && { _id }),
      }));

    const updated = {
      ...userData,
      url: urls,
    };

    setUserData(updated);
    onChange?.(updated);
  };



  useEffect(() => {
    const fetchStates = async () => {
      setIsLoadingStates(true);
      setError(null);
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          "states=true"
        );
        if (!response.status) throw new Error("Failed to fetch states");
        setStates(response.data || []);
      } catch (err) {
        console.error("Error fetching states:", err);
        setError("Failed to fetch states. Please try again.");
      } finally {
        setIsLoadingStates(false);
      }
    };
    fetchStates();
  }, []);

  useEffect(() => {
    if (initialUserData?.state) {
      fetchCities(initialUserData.state);
    }
    if (initialUserData?.city) {
      fetchNeighborhood(initialUserData.city);
    }
  }, [initialUserData]);

  const fetchNeighborhood = async (state) => {
    setIsLoadingNeighborhood(true);
    setError(null);

    try {
      const response = await services.get(
        "user/get-neighborhood?",
        `city=${state}`
      );
      if (!response.status) {
        throw new Error("Failed to fetch neighborhood");
      }
      setNeighborhood(response?.data || []);
    } catch (err) {
      console.error("Error fetching neighborhood:", err);
      setError("Failed to fetch neighborhood. Please try again.");
    } finally {
      setIsLoadingNeighborhood(false);
    }
  };

  const fetchCities = async (state) => {
    setIsLoadingCities(true);
    setError(null);
    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        `states=${state}&cities=true`
      );
      if (!response.status) throw new Error("Failed to fetch cities");
      setCities(response.data || []);
    } catch (err) {
      console.error("Error fetching cities:", err);
      setError("Failed to fetch cities. Please try again.");
    } finally {
      setIsLoadingCities(false);
    }
  };

  const socialMediaOptions = [
    "Facebook",
    "LinkedIn",
    "Twitter",
    "Instagram",
    "YouTube",
    "Pinterest",
    "Snapchat",
    "TikTok",
  ];

  const handleStateSelection = async (e) => {
    const selectedState = e.target.value;
    const updated = {
      ...userData,
      state: selectedState,
      city: "",
      city_with_state: "",
    };
    setUserData(updated);
    onChange(updated);
    await fetchCities(selectedState);
  };

  const handleCitySelection = (e) => {
    const selectedCity = e.target.value;
    const updated = {
      ...userData,
      city: selectedCity,
      city_with_state: `${selectedCity}, ${userData.state}`,
    };
    setUserData(updated);
    onChange(updated);
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      {/* Primary Contact Information */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          type="text"
          name="first_name"
          value={userData?.first_name}
          disabled={!isEditable}
          onChange={handleInputChange}
          error={formErrors.first_name}
          width="w-full md:w-1/3"
          placeholder="Enter First Name"
        />

        <DynamicInput
          label="Last Name"
          type="text"
          name="last_name"
          value={userData?.last_name}
          onChange={handleInputChange}
          error={formErrors?.last_name}
          disabled={!isEditable}
          width="w-full md:w-1/3"
          placeholder="Enter Last Name"
        />

        <DynamicInput
          label="Years of Experience"
          type="number"
          disabled={!isEditable}
          name="experience"
          value={userData?.experience}
          onChange={handleInputChange}
          placeholder="Enter years of experience"
          error={formErrors?.experience}
          width="w-full md:w-1/3"
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label={"Contact Number"}
          type="text"
          name="phone_number"
          value={
            isEditable
              ? userData?.phone_number || ""
              : formatPhoneNumberToText(userData?.phone_number)
          }
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors?.phone_number}
          placeholder={"Enter Contact Number"}
          width="w-full  md:w-1/3"
        />

        <DynamicInput
          label={"Email Address"}
          type="email"
          name="email"
          value={userData?.email || ""}
          onChange={handleInputChange}
          error={formErrors?.email}
          placeholder="Enter Email Address"
          width="w-full  md:w-1/3"
          disabled={!userData?.new}
          className={`${!userData?.new ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
        />

        <DynamicDropdown
          label="Specialty"
          name="specialty"
          disabled={!isEditable}
          value={userData?.specialty}
          onChange={handleInputChange}
          options={[
            { value: "property_management", label: "Property Management" },
            {
              value: "real_estate_consulting",
              label: "Real Estate Consulting",
            },
            { value: "home_inspection", label: "Home Inspection" },
            { value: "mortgage_brokerage", label: "Mortgage Brokerage" },
            { value: "legal_services", label: "Legal Services" },
            { value: "appraisal_services", label: "Appraisal Services" },
            { value: "real_estate_marketing", label: "Real Estate Marketing" },
          ]}
          error={formErrors.specialty}
          width="w-full md:w-1/3"
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Credential Expiration Date"
          name="credential_expiration_date"
          type="date"
          value={userData.credential_expiration_date?.slice(0, 10) || ""}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors?.credential_expiration_date}
          width="w-full md:w-1/3"
          placeholder="Select Date"
        />

        <DynamicDropdown
          label="Timezone"
          name="time_zone"
          value={userData?.time_zone}
          onChange={handleInputChange}
          options={["Eastern", "Central", "Mountain", "Pacific", "UTC"].map((tz) => ({ value: tz, label: `${tz} Time` }))}
          disabled={!isEditable}
          required
          width="w-full md:w-1/3"
          error={formErrors?.time_zone}
        />
      </div>


      <DynamicInput
        label="Services Offered"
        type="text"
        disabled={!isEditable}
        name="services_offered"
        value={userData.services_offered}
        onChange={handleInputChange}
        error={formErrors.services_offered}
        placeholder="Enter Offered Services (Seperate by comma)"
        width="w-full"
      />

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Company Name"
          type="text"
          name="company_name"
          disabled={!isEditable}
          value={userData?.company_name}
          onChange={handleInputChange}
          error={formErrors?.company_name}
          width="w-full md:w-1/3"
          placeholder="Enter Company Name"
        />

        <DynamicInput
          label={"Company Title"}
          type="text"
          name="company_title"
          value={userData?.company_title}
          onChange={handleInputChange}
          placeholder="Enter Company Title"
          width="w-full  md:w-1/3"
          disabled={!userData?.company_name || !isEditable}
          required={!!userData?.company_name}
          error={formErrors.company_title}
        />

        <DynamicInput
          label="Office Address"
          type="text"
          name="office_address"
          disabled={!isEditable}
          value={userData.office_address}
          onChange={handleInputChange}
          placeholder="Enter Office Address"
          error={formErrors.office_address}
          width="w-full md:w-1/3"
        />
      </div>

      {/* Address */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-row gap-5">
          <DynamicDropdown
            label="State"
            name="state"
            value={userData?.state}
            onChange={handleStateSelection}
            options={
              isLoadingStates
                ? [{ value: "", label: "Loading..." }]
                : states.map((s) => ({ value: s, label: s }))}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            placeholder="Select State"
            error={formErrors?.state}
          />
          <DynamicInput
            label="Zip Code"
            name="zipcode"
            type="number"
            value={userData?.zipcode}
            onChange={handleInputChange}
            disabled={!isEditable || !userData?.state}
            width="w-full md:w-1/2"
            maxLength={5}
            placeholder="Enter Zip Code"
            error={formErrors?.zipcode}
          />
          <DynamicDropdown
            label="City"
            name="city"
            value={userData?.city}
            onChange={handleCitySelection}
            options={
              isLoadingCities
                ? [{ value: "", label: "Loading..." }]
                : cities.map((c) => ({ value: c, label: c }))}
            disabled={!isEditable || !userData?.zipcode}
            width="w-full md:w-1/2"
            placeholder="Select City"
            error={formErrors?.city} />
          <DynamicDropdown
            label="Neighborhood"
            name="neighborhood"
            value={userData?.neighborhood}
            onChange={handleInputChange}
            options={
              isLoadingNeighborhood
                ? [{ value: "", label: "Loading..." }]
                : Neighborhood.map((city, index) => ({
                  value: city,
                  label: city,
                }))}
            disabled={!isEditable || !userData?.city}
            placeholder="Select Neighborhood"
            width="w-full md:w-1/2"
            error={formErrors?.neighborhood}
          />

          <DynamicInput
            label="Street Address"
            name="street_address"
            value={userData?.street_address}
            onChange={handleInputChange}
            disabled={!isEditable || !userData?.neighborhood}
            width="w-full"
            placeholder="Enter Street Address"
            error={formErrors?.street_address}
          />
        </div>
      </div>

      <DynamicInput
        label="Description"
        type="textarea"
        disabled={!isEditable}
        name="description"
        value={userData?.description || ""}
        onChange={handleInputChange}
        error={formErrors.description}
        width="w-full"
        placeholder="A description of the services offered by the Vendor and their respective Company"
      />

      <div className="border-b-2 border-gray-200"></div>

      <h5 className={`${styles.heading5} text-gray`}>Social Links</h5>

      <DynamicFields
        value={userData?.url || []}
        options={socialMediaOptions}
        labelField="Platform"
        valueField="Link"
        objectKey1="name"
        objectKey2="link"
        useDropdown={true}
        disabled={!isEditable}
        onFieldsChange={handleFieldsChange}
      />
      <div className="border-b-2 border-gray-200"></div>

      {/* Licensure Section */}
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between gap-5">
          <h5 className={`${styles.heading5} text-gray`}>Licensure</h5>
          <button
            onClick={togglePopup}
            className={`flex items-center ${styles.buttonText} ${styles.buttonSmall}`}
          >
            <FiPlus className="inline-block mr-2" />
            <span>Upload Files</span>
          </button>
          {showPopup && (
            <UploadAttachmentPopup
              onClose={() => setShowPopup(false)}
              onFilesUploaded={handleFilesUploaded}
              dropdownOptions={dropdownOptions}
            />
          )}
        </div>

        <div className="overflow-x-auto">
          <AttachmentsTable
            headers={headers}
            data={uploadedDocuments}
            actions={actions}
            dropdownOptions={dropdownOptions}
          />
        </div>
      </div>
    </div>
  );
};

export default BasicInformationForm;