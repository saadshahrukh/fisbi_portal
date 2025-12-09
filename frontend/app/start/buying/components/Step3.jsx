import React from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";

const Step3 = ({ formData, formErrors, handleInputChange }) => {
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
    <div className="flex flex-col gap-5">
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          type="text"
          name="brokerFirstName"
          value={formData.brokerFirstName}
          onChange={handleInputChange}
          error={formErrors.brokerFirstName}
          width="w-full md:w-1/2"
          placeholder="Enter First Name"
          required={true}
        />

        <DynamicInput
          label="Last Name"
          type="text"
          name="brokerLastName"
          value={formData.brokerLastName}
          onChange={handleInputChange}
          error={formErrors.brokerLastName}
          width="w-full md:w-1/2"
          placeholder="Enter Last Name"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Email Address"
          type="email"
          name="brokerEmail"
          value={formData.brokerEmail}
          onChange={handleInputChange}
          error={formErrors.brokerEmail}
          width="w-full md:w-1/2"
          placeholder="Enter Email Address"
          required={true}
        />

        <DynamicInput
          label="Contact Number"
          type="text"
          name="brokerPhoneNumber"
          value={formatPhoneNumberToText(formData?.brokerPhoneNumber)}
          onChange={handleInputChange}
          error={formErrors.brokerPhoneNumber}
          width="w-full md:w-1/2"
          placeholder="Enter Contact Number"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Company Name"
          type="text"
          name="brokerCompanyName"
          value={formData.brokerCompanyName}
          onChange={handleInputChange}
          error={formErrors.brokerCompanyName}
          width="w-full md:w-1/2"
          placeholder="Enter Company Name"
        />
      </div>
    </div>
  );
};

export default Step3;
