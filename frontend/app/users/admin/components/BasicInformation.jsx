import React, { useState, useEffect } from "react";
import {
  DynamicInput,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import Service from "@/app/lib/services/api.services.js";
import styles from "@/app/styles/styles";

const service = new Service();

const BasicInformationForm = ({
  userData: initialUserData,
  onChange,
  formErrors,
  isEditable,
}) => {
  const [userData, setUserData] = useState(initialUserData || {});

  useEffect(() => {
    setUserData(initialUserData);
  }, [initialUserData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    let updatedData = { ...userData };
    if (name === "phone_number") {
      const formattedValue = formatPhoneNumberToNumber(value);
      updatedData[name] = formattedValue;
    } else {
      updatedData[name] = value;
    }

    setUserData(updatedData);
    onChange(updatedData);
  };

  const formatPhoneNumberToText = (phoneNumber) => {
    if (!phoneNumber) return "";
    const phoneString = phoneNumber.toString();
    const cleaned = phoneString.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneString;
  };

  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    const cleaned = phoneNumberText.replace(/\D/g, "");
    return cleaned;
  };

  return (
    <div className="flex flex-col p-10 gap-5 bg-white rounded-lg">
      <h5 className={`${styles.heading5} text-gray`}>Basic Information</h5>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          type="text"
          name="first_name"
          value={userData?.first_name || ""}
          onChange={handleInputChange}
          error={formErrors?.first_name}
          disabled={!isEditable}
          width="w-full md:w-1/2"
          placeholder="Enter First Name"
          required={true}
        />

        <DynamicInput
          label="Last Name"
          type="text"
          name="last_name"
          value={userData?.last_name || ""}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors?.last_name}
          width="w-full md:w-1/2"
          placeholder="Enter Last Name"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Contact Number"
          // type="text"
          name="phone_number"
          value={formatPhoneNumberToText(userData.phone_number || "")}
          disabled={!isEditable}
          onChange={handleInputChange}
          error={formErrors?.phone_number}
          placeholder="Enter Contact Number"
          width="w-full md:w-1/2"
          required={true}
        />

        <DynamicInput
          label="Email Address"
          type="email"
          name="email"
          value={userData?.email || ""}
          onChange={handleInputChange}
          error={formErrors?.email}
          disabled={!userData?.new}
          placeholder="Enter Email Address"
          width="w-full md:w-1/2"
          className={`${
            !userData?.new ? "bg-gray-100 cursor-not-allowed" : ""
          }`}
          required={true}
        />
      </div>

      {/* Timezone Dropdown */}
      <div className="flex flex-row gap-5">
        <DynamicDropdown
          label="Timezone"
          name="time_zone"
          value={userData?.time_zone || "Mountain"}
          onChange={(e) => handleInputChange(e)}
          options={[
            { value: "Eastern", label: "Eastern Time (ET)" },
            { value: "Central", label: "Central Time (CT)" },
            { value: "Mountain", label: "Mountain Time (MT)" },
            { value: "Pacific", label: "Pacific Time (PT)" },
            { value: "UTC", label: "UTC (Coordinated Universal Time)" },
          ]}
          error={formErrors?.timezone}
          width="w-full md:w-1/2"
          disabled={!isEditable}
          required={true}
        />
      </div>
    </div>
  );
};

export default BasicInformationForm;
