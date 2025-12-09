import React from "react";
import {
  DynamicInput,
  CustomRadioButton,
} from "@/app/components/DynamicComponents";
import { FiPhone, FiMail } from "react-icons/fi";
import styles from "@/app/styles/styles";

const Step1 = ({ formData, formErrors,handleInputChange }) => {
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

      {/* Decision Question: Registered Company */}
      <div className="flex flex-row gap-2.5 items-center justify-between">
        <label className={`${styles.labelText} text-gray !text-[18px]`}>
          Do you have a registered company on FSBi?
        </label>
      </div>
      <CustomRadioButton
        name="hasCompany"
        options={[
          { value: "Yes", label: "Yes" },
          { value: "No", label: "No" },
        ]}
        selectedValue={formData.hasCompany}
        onChange={handleInputChange}
        error={formErrors.hasCompany}
      />

      {/* Conditional Company Inputs */}
      {formData.hasCompany === "Yes" && (
        <div className="flex flex-row w-full gap-5 mt-4">
          <DynamicInput
            label={"Company Name"}
            type="text"
            name="companyName"
            value={formData.companyName}
            onChange={handleInputChange}
            error={formErrors.companyName}
            width="w-full"
            placeholder="Enter your company name"
            required={true}
          />
          <DynamicInput
            label={"Company Id "}
            type="text"
            name="companyId"
            value={formData.companyId}
            onChange={handleInputChange}
            error={formErrors.companyId}
            width="w-full"
            placeholder="Enter Company Id"
            required={true}
          />
        </div>
      )}
    </div>
  );
};

export default Step1;
