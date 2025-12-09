import React from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";
import { FiPhone, FiMail } from "react-icons/fi";

const Step1 = ({ formData, formErrors, handleInputChange }) => {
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

  return (
    <div className="flex flex-col gap-5 w-full">
      <div className="flex flex-row w-full gap-5">
        <DynamicInput
          label={"First Name"}
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleInputChange}
          error={formErrors.firstName}
          width="w-full "
          placeholder="Enter your first name"
          required={true}
        />

        <DynamicInput
          label={"Last Name"}
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleInputChange}
          error={formErrors.lastName}
          width="w-full "
          placeholder="Enter your last name"
          required={true}
        />
      </div>

      <div className="flex flex-row w-full gap-5">
        <DynamicInput
          label={"Email Address"}
          type="email"
          name="email"
          value={formData.email}
          onChange={handleInputChange}
          error={formErrors.email}
          leftIcon={<FiMail />}
          width="w-full "
          placeholder="Enter your email address"
          required={true}
        />

        <DynamicInput
          label={"Contact Number"}
          type="text"
          name="phoneNumber"
          value={formatPhoneNumberToText(formData?.phoneNumber)}
          onChange={handleInputChange}
          error={formErrors.phoneNumber}
          leftIcon={<FiPhone />}
          width="w-full "
          placeholder="Enter your contact number"
          required={true}
        />
      </div>
    </div>
  );
};

export default Step1;
