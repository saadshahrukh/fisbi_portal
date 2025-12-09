import React from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";

const Step4 = ({ formData, formErrors, handleInputChange }) => {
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
          name="loanOfficerFirstName"
          value={formData.loanOfficerFirstName}
          onChange={handleInputChange}
          error={formErrors.loanOfficerFirstName}
          width="w-full md:w-1/2"
          placeholder="Enter First Name"
          required={true}
        />

        <DynamicInput
          label="Last Name"
          type="text"
          name="loanOfficerLastName"
          value={formData.loanOfficerLastName}
          onChange={handleInputChange}
          error={formErrors.loanOfficerLastName}
          width="w-full md:w-1/2"
          placeholder="Enter Last Name"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Email Address"
          type="email"
          name="loanOfficerEmail"
          value={formData.loanOfficerEmail}
          onChange={handleInputChange}
          error={formErrors.loanOfficerEmail}
          width="w-full md:w-1/2"
          placeholder="Enter Email Address"
          required={true}
        />

        <DynamicInput
          label="Contact Number"
          type="text"
          name="loanOfficerPhoneNumber"
          value={formatPhoneNumberToText(formData?.loanOfficerPhoneNumber)}
          onChange={handleInputChange}
          error={formErrors.loanOfficerPhoneNumber}
          width="w-full md:w-1/2"
          placeholder="Enter Contact Number"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Company Name"
          type="text"
          name="loanOfficerCompanyName"
          value={formData.loanOfficerCompanyName}
          onChange={handleInputChange}
          error={formErrors.loanOfficerCompanyName}
          width="w-full md:w-1/2"
          placeholder="Enter Contact Number"
        />
      </div>
    </div>
  );
};

export default Step4;
