import React, { useState, useEffect } from "react";
import {
  DynamicInput,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import { FiPhone, FiMail } from "react-icons/fi";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const Step2 = ({ formData, formErrors, handleInputChange, setFormData }) => {
  const [serviceOptions] = useState([
    { label: "Lending Services", value: "lending_services" },
    { label: "Property Inspection", value: "property_inspection" },
    { label: "Plumbing Services", value: "plumbong_services" },
    { label: "Roof Inspection", value: "roof_inspection" },
    { label: "Electrician", value: "electrician" },
    { label: "Escrow title Company", value: "excrow" },
    { label: "Property Management", value: "property_management" },
    { label: "Other Services", value: "other" },
  ]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);

  // Fetch states on mount
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await services.get("user/get-state-or-cities?states=true");
        if (res.status) setStates(res.data);
      } catch (err) {
        console.error("Failed to load states:", err);
      }
    };
    fetchStates();
  }, []);

  // Fetch cities when state changes
  useEffect(() => {
    if (!formData.preferredState) return;
    const fetchCities = async () => {
      try {
        const res = await services.get(
          `user/get-state-or-cities?states=${formData.preferredState}&cities=true`
        );
        if (res.status) setCities(res.data);
      } catch (err) {
        console.error("Failed to load cities:", err);
      }
    };
    fetchCities();
  }, [formData.preferredState]);

  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex flex-row gap-5 w-full">
        <DynamicInput
          label="First Name"
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleInputChange}
          error={formErrors.firstName}
          width="w-1/2"
          placeholder="Enter first name"
          required
        />
        <DynamicInput
          label="Last Name"
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleInputChange}
          error={formErrors.lastName}
          width="w-1/2"
          placeholder="Enter last name"
          required
        />
      </div>

      <div className="flex flex-row gap-5 w-full">
        {/* <DynamicInput
          label="Company Name"
          type="text"
          name="companyName"
          value={formData.companyName}
          onChange={handleInputChange}
          error={formErrors.companyName}
          width="w-1/2"
          placeholder="Enter company name"
          required
        /> */}
        <DynamicDropdown
          label="Services Offered"
          name="servicesOffered"
          value={formData.servicesOffered}
          onChange={handleInputChange}
          options={serviceOptions}
          error={formErrors.servicesOffered}
          width="w-1/2"
          placeholder="Select service offered"
          required
        />
        <DynamicInput
          label="Company Email"
          type="email"
          name="companyEmail"
          value={formData.companyEmail}
          onChange={handleInputChange}
          error={formErrors.companyEmail}
          leftIcon={<FiMail />}
          width="w-1/2"
          placeholder="Enter company email"
          required
        />
      </div>

      <div className="flex flex-row gap-5 w-full">
        <DynamicInput
          label="Contact Number"
          type="text"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleInputChange}
          error={formErrors.phoneNumber}
          leftIcon={<FiPhone />}
          width="w-1/2"
          placeholder="Enter contact number"
          required
        />

        <DynamicDropdown
          label="Preferred Neighborhood"
          name="preferredNeighborhood"
          value={formData.preferredNeighborhood}
          onChange={handleInputChange}
          options={[
            { label: "Beacon Hill", value: "Beacon Hill" },
            { label: "Fells Point", value: "Fells Point" },
            { label: "Wicker Park", value: "Wicker Park" },
            { label: "North Beach", value: "North Beach" },
            { label: "Greenwich Village", value: "Greenwich Village" },
          ]}
          error={formErrors.preferredNeighborhood}
          width="w-full md:w-1/3"
          placeholder="Preferred neighborhood"
          disabled={!formData.preferredCity}
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5 w-full">
        <DynamicDropdown
          label="City"
          name="preferredCity"
          value={formData.preferredCity}
          onChange={handleInputChange}
          options={cities.map((c) => ({ label: c, value: c }))}
          error={formErrors.preferredCity}
          width="w-1/3"
          placeholder="Select city"
          required
        />
        <DynamicDropdown
          label="State"
          name="preferredState"
          value={formData.preferredState}
          onChange={handleInputChange}
          options={states.map((s) => ({ label: s, value: s }))}
          error={formErrors.preferredState}
          width="w-1/3"
          placeholder="Select state"
          required
        />
        <DynamicInput
          label="Zip Code"
          type="text"
          name="zipCode"
          value={formData.zipCode}
          onChange={handleInputChange}
          error={formErrors.zipCode}
          width="w-1/3"
          placeholder="Enter ZIP code"
          required
        />
      </div>

      {/* Row 6: Description */}
      <div className="w-full">
        <DynamicInput
          label="Description"
          type="textarea"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          error={formErrors.description}
          width="w-full"
          placeholder="Enter description"
        />
      </div>
    </div>
  );
};

export default Step2;
