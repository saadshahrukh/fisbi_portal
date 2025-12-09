import React, { useState, useEffect } from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";

export default function DetailedInformationForm({
  userData: initialUserData,
  onChange,
  isEditable,
}) {
  const [userData, setUserData] = useState(initialUserData || {});

  useEffect(() => {
    setUserData(initialUserData);
    console.log("User Data", initialUserData);
  }, [initialUserData]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (
      name === "secondary_phone_number" ||
      name === "whatsapp_number" ||
      name === "landline_number" ||
      name === "fax_number"
    ) {
      const rawValue = formatPhoneNumberToNumber(value);
      const updatedData = { ...userData, [name]: rawValue };
      setUserData(updatedData);
      onChange(updatedData);
    } else {
      const updatedData = { ...userData, [name]: value };
      setUserData(updatedData);
      onChange(updatedData);
    }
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
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Secondary Email Address"
          type="email"
          name="secondary_email"
          disabled={!isEditable}
          value={userData.secondary_email || ""}
          onChange={handleInputChange}
          placeholder="Enter Secondary Email Address"
          width="w-full md:w-1/3"
        />

        <DynamicInput
          label="Secondary Phone Number"
          type="text"
          name="secondary_phone_number"
          disabled={!isEditable}
          value={formatPhoneNumberToText(userData.secondary_phone_number)}
          onChange={handleInputChange}
          placeholder="Enter Secondary Phone Number"
          width="w-full md:w-1/3"
        />

        <DynamicInput
          label="WhatsApp Number"
          type="text"
          name="whatsapp_number"
          disabled={!isEditable}
          value={formatPhoneNumberToText(userData.whatsapp_number)}
          onChange={handleInputChange}
          placeholder="Enter WhatsApp Number"
          width="w-full md:w-1/3"
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Landline Number"
          type="text"
          disabled={!isEditable}
          name="landline_number"
          value={formatPhoneNumberToText(userData.landline_number)}
          onChange={handleInputChange}
          placeholder="Enter Landline Number"
          width="w-full md:w-1/2"
        />

        <DynamicInput
          label="Fax Number"
          type="text"
          name="fax_number"
          disabled={!isEditable}
          value={formatPhoneNumberToText(userData.fax_number)}
          onChange={handleInputChange}
          placeholder="Enter Fax Number"
          width="w-full md:w-1/2"
        />
      </div>

      <DynamicInput
        label="Notes"
        type="textarea"
        disabled={!isEditable}
        name="note"
        value={userData?.note || ""}
        onChange={handleInputChange}
        placeholder="Enter Notes"
        rows={3}
      />
    </div>
  );
}
