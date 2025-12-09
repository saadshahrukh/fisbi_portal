import React, { useState } from "react";
import { DynamicInput } from "@/app/components/DynamicComponents";
import styles from "@/app/styles/styles";

const Information = ({ formData = {}, onChange, formErrors = {} }) => {
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    onChange({ ...formData, [name]: value });
  };

  const handleScheduledTimeChange = (e, type) => {
    const { value } = e.target;
    onChange({
      ...formData,
      scheduled_visit_time: {
        ...formData.scheduled_visit_time,
        [type]: value,
      },
    });
  };

  return (
    <div className="flex flex-col bg-white rounded-lg p-7 gap-5 shadow-md">
      <h5 className={`${styles.heading5} text-gray`}>New Site Visit Request</h5>

      {/* Dynamic Inputs */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Property Name"
          type="text"
          name="property_name"
          value={formData.property_name || ""}
          onChange={handleInputChange}
          placeholder="Enter Property Name"
          width="w-full md:w-1/3"
          error={formErrors.property_name}
          required={true}
        />
        <DynamicInput
          label="Property ID"
          type="text"
          name="property_ID"
          value={formData.property_ID || ""}
          onChange={handleInputChange}
          placeholder="Enter Property ID"
          width="w-full md:w-1/3"
          error={formErrors.property_ID}
          required={true}
        />
        <DynamicInput
          label="Property Owner"
          type="text"
          name="property_owner"
          value={formData.property_owner || ""}
          onChange={handleInputChange}
          placeholder="Enter Property Owner"
          width="w-full md:w-1/3"
          error={formErrors.property_owner}
        />
      </div>

      {/* More Dynamic Inputs */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Location"
          type="text"
          name="location"
          value={formData.location || ""}
          onChange={handleInputChange}
          placeholder="Enter Location"
          width="w-full md:w-1/3"
          error={formErrors.location}
          required={true}
        />
        <DynamicInput
          label="Request Date"
          type="date"
          name="request_date"
          value={formData.request_date || ""}
          onChange={handleInputChange}
          placeholder="Enter Request Date"
          width="w-full md:w-1/3"
          error={formErrors.request_date}
        />
        <div className="flex flex-row gap-2.5 w-1/3">
          <DynamicInput
            label="Scheduled Visit Date"
            type="date"
            name="scheduled_visit_date"
            value={formData.scheduled_visit_time?.date || ""}
            onChange={(e) => handleScheduledTimeChange(e, "date")}
            error={formErrors.scheduled_visit_time?.date}
            width="w-full md:w-1/2"
          />
          <DynamicInput
            label="Scheduled Visit Time"
            type="time"
            name="scheduled_visit_time"
            value={formData.scheduled_visit_time?.time || ""}
            onChange={(e) => handleScheduledTimeChange(e, "time")}
            error={formErrors.scheduled_visit_time?.time}
            width="w-full md:w-1/2"
          />
        </div>
      </div>
    </div>
  );
};

export default Information;
