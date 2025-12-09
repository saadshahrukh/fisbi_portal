import React, { useState, useEffect } from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";
import { PreferredContactTimeTable } from "@/app/components/Tables";
import styles from "@/app/styles/styles";

const BasicInformationForm = ({
  userData,
  onChange,
  formErrors,
  isEditable,
  userId
}) => {

  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    const cleaned = String(phoneNumberText).replace(/\D/g, "");
    return cleaned;
  };

  const formatPhoneNumberToText = (phoneNumber) => {
    if (!phoneNumber) return "";
    const phoneString = String(phoneNumber);
    const cleaned = phoneString.replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) {
      return `(${match[1]}) ${match[2]}-${match[3]}`;
    }
    return phoneString;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedValue = name === "phone_number" ? formatPhoneNumberToNumber(value) : value;
    onChange({ ...userData, [name]: updatedValue });
  };

  const handleGetPreferredTimes = (selectedDays) => {
    const preferredContactTiming = Object.entries(selectedDays).map(([day, data]) => ({
      name: day,
      checked: data.checked,
      startTime: data.startTime,
      endTime: data.endTime,
    }));
    onChange({ ...userData, preferred_contact_timing: preferredContactTiming });
  };

  return (
    <div className="flex flex-col p-7 gap-5 bg-white rounded-lg">
      {/* Header */}
      <h5 className={`${styles.heading5} text-gray`}>Basic Information</h5>

      {/* Name Fields */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          type="text"
          name="first_name"
          value={userData?.first_name}
          onChange={handleInputChange}
          placeholder="Enter First Name"
          disabled={!isEditable}
          width="w-full md:w-1/3"
          error={formErrors?.first_name}
        />
        <DynamicInput
          label="Last Name"
          type="text"
          name="last_name"
          value={userData?.last_name}
          onChange={handleInputChange}
          placeholder="Enter Last Name"
          disabled={!isEditable}
          width="w-full md:w-1/3"
          error={formErrors?.last_name}
        />
        <DynamicInput
          label="Email Address"
          type="email"
          name="email"
          value={userData?.email}
          onChange={handleInputChange}
          placeholder="Enter Email Address"
           disabled={userId !== "new"}
          width="w-full md:w-1/3"
          error={formErrors?.email}
        />
      </div>

      {/* Contact and Other Info */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Contact Number"
          type="text"
          name="phone_number"
          value={
            isEditable
              ? userData?.phone_number || ""
              : formatPhoneNumberToText(userData?.phone_number)
          }
          onChange={handleInputChange}
          placeholder="Enter Contact Number"
          disabled={!isEditable}
          width="w-full md:w-1/3"
          error={formErrors?.phone_number}
        />
        <DynamicInput
          label="Supervisor"
          type="text"
          name="supervisor"
          value={userData?.supervisor}
          onChange={handleInputChange}
          placeholder="Enter Supervisor's Name"
          disabled={!isEditable}
          width="w-full md:w-1/3"
          error={formErrors?.supervisor}
        />
        <DynamicInput
          label="Year of Experience"
          type="number"
          name="experience"
          value={userData?.experience || ""}
          onChange={handleInputChange}
          placeholder="Year of Experience"
          disabled={!isEditable}
          width="w-full md:w-1/3"
          error={formErrors?.experience}
        />
      </div>

      {/* Skills Field */}
      <DynamicInput
        label="Skills"
        type="textarea"
        name="skills"
        value={userData?.skills || ""}
        onChange={handleInputChange}
        placeholder="Please list your set of skills"
        disabled={!isEditable}
        width="w-full"
        error={formErrors?.skills}
      />

      {/* Divider */}
      <div className="border-b-2 border-gray-200 my-5"></div>

      {/* Preferred Contact Time */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Preferred Time of Contact</h6>
        {userData?.preferred_contact_timing ? (
          <PreferredContactTimeTable
            initialData={userData?.preferred_contact_timing}
            onGetPreferredTimes={handleGetPreferredTimes}
            isEditable={isEditable}
          />
        ) : null}
      </div>
    </div>
  );
};

export default BasicInformationForm;
