import React, { useState, useEffect } from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";

const LenderInformationForm = ({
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
    let { name, value } = e.target;
    const nameParts = name.split(" ");

    const updatedData = { ...userData };

    if (nameParts.length > 1) {
      updatedData[nameParts[0]] = value;

      if (updatedData.buyer_id?.lender_id) {
        updatedData.buyer_id.lender_id[nameParts[1]] = value;
      } else {
        updatedData.buyer_id = updatedData.buyer_id || {};
        updatedData.buyer_id.lender_id = updatedData.buyer_id.lender_id || {};
        updatedData.buyer_id.lender_id[nameParts[1]] = value;
      }
    } else {
      updatedData[nameParts[0]] = value;
    }

    setUserData(updatedData);
    onChange(updatedData);
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-col gap-5">
        <div className="flex flex-row gap-5">
          <DynamicInput
            label="First Name"
            type="text"
            name="lender_first_name first_name"
            value={userData?.buyer_id?.lender_id?.first_name}
            onChange={handleInputChange}
            error={formErrors.lender_first_name}
            disabled={!isEditable}
            width="w-full md:w-1/3"
            placeholder="Enter First Name"
            required={true}
          />
          <DynamicInput
            label="Last Name"
            type="text"
            name="lender_last_name last_name"
            value={userData?.buyer_id?.lender_id?.last_name}
            onChange={handleInputChange}
            error={formErrors.lender_last_name}
            width="w-full md:w-1/3"
            placeholder="Enter Last Name"
            disabled={!isEditable}
            required={true}
          />
          <DynamicInput
            label="Contact Number"
            type="number"
            name="lender_phone_number phone_number"
            value={userData?.buyer_id?.lender_id?.phone_number}
            onChange={handleInputChange}
            error={formErrors.lender_phone_number}
            width="w-full md:w-1/3"
            placeholder="Enter Contact Number"
            disabled={!isEditable}
            required={true}
          />
        </div>
        <div className="flex flex-row gap-5">
          <DynamicInput
            label="Email Address"
            type="email"
            name="lender_email email"
            value={userData?.buyer_id?.lender_id?.email}
            onChange={handleInputChange}
            error={formErrors.lender_email}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            placeholder="Enter Email Address"
            required={true}
          />
          <DynamicInput
            label="Company Name"
            type="text"
            name="lender_company_name company_name"
            value={userData?.buyer_id?.lender_id?.company_name}
            onChange={handleInputChange}
            error={formErrors.lender_company_name}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            placeholder="Enter Email Address"
            required={true}
          />
        </div>
      </div>
    </div>
  );
};

export default LenderInformationForm;
