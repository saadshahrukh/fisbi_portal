import React, { useState } from "react";
import Information from "@/app/users/agent/components/Information";
import Ribbon from "@/app/shared/components/StatusRibbon";

export default function Profile() {
  const [formData, setFormData] = useState({
    property_name: "",
    property_ID: "",
    property_owner: "",
    location: "",
    request_date: "",
    scheduled_visit_time: {
      date: "",
      time: "",
    },
  });

  const handleFormChange = (newData) => {
    setFormData((prev) => ({ ...prev, ...newData }));
  };

  const handleSubmit = () => {
    // Perform form validation
    const requiredFields = [
      "property_name",
      "property_ID",
      "location",
      "request_date",
    ];
    const isFormValid = requiredFields.every((field) => formData[field]);

    if (!isFormValid) {
      alert("Please fill in all required fields");
      return;
    }

    // Log the form data to the console
    console.log("Submitted Form Data:", formData);
    alert("Profile submitted successfully! Check the console for details.");

    // Clear the form (optional)
    setFormData({
      property_name: "",
      property_ID: "",
      property_owner: "",
      location: "",
      request_date: "",
      scheduled_visit_time: {
        date: "",
        time: "",
      },
    });
  };

  return (
    <div className="flex flex-col gap-5 w-full">
      <Ribbon handleSave={handleSubmit} />
      <Information formData={formData} onChange={handleFormChange} />
    </div>
  );
}
