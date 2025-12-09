import React from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";

export default function LocationInformationForm({
  formData,
  onChange,
  formErrors,
  isEditing
}) {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onChange({ [name]: value });
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Market Overview"
          type="text"
          name="market_overview"
          value={formData.market_overview}
          onChange={handleInputChange}
          error={formErrors.market_overview}
          width="w-full md:w-1/2"
          placeholder="Enter Market Overview"
          required={true}
            disabled={!isEditing} 
        />

        <DynamicInput
          label="Submarket Overview"
          type="text"
          name="submarket_overview"
          value={formData.submarket_overview}
          onChange={handleInputChange}
          error={formErrors.submarket_overview}
          width="w-full md:w-1/2"
          placeholder="Enter Submarket Overview"
            disabled={!isEditing} 
        />
      </div>
    </div>
  );
}
