import React, { useEffect, useState } from "react";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import { PreferredContactTimeTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const BasicInformationForm = ({
  
  userData,
  onChange,
  formErrors,
  isEditable,
  userId ,
}) => {
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState(false);

  const formatPhoneNumberToText = (phoneNumber) => {
    if (!phoneNumber) return "";
    const cleaned = phoneNumber.toString().replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : cleaned;
  };

  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    return phoneNumberText.replace(/\D/g, "");
  };
  

  useEffect(() => {
    let isMounted = true;
    const fetchStates = async () => {
      setIsLoadingStates(true);
      try {
        const response = await services.get("user/get-state-or-cities?", "states=true");
       
        if (!response.status) throw new Error("Failed to fetch states");
        if (isMounted) setStates(response.data || []);
      } catch (err) {
        console.error("Error fetching states:", err);
        if (isMounted) setError("Failed to fetch states. Please try again.");
      } finally {
        if (isMounted) setIsLoadingStates(false);
      }
    };
    fetchStates();
    return () => { isMounted = false; };
  }, []);

  useEffect(() => {
    if (userData?.office_state) fetchCities(userData.office_state);
  }, [userData?.office_state]);

  useEffect(() => {
    if (userData?.office_city) fetchNeighborhoods(userData.office_city);
  }, [userData?.office_city]);

  const fetchCities = async (state) => {
    setIsLoadingCities(true);
    try {
      const response = await services.get("user/get-state-or-cities?", `states=${state}&cities=true`);
      if (response.status) {
        setCities(response.data || []);
      }
    } finally {
      setIsLoadingCities(false);
    }
  };

  const fetchNeighborhoods = async (city) => {
    setIsLoadingNeighborhoods(true);
    try {
      const response = await services.get("user/get-neighborhood?", `city=${city}`);
      if (response.status) {
        setNeighborhoods(response.data || []);
      }
    } finally {
      setIsLoadingNeighborhoods(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedValue = name === "phone_number" ? formatPhoneNumberToNumber(value) : value;
    onChange({ ...userData, [name]: updatedValue });
  };

  const handleStateSelection = async (e) => {
    const selectedState = e.target.value;
    onChange({
      ...userData,
      office_state: selectedState,
      office_city: "",
      office_city_with_state: "",
      office_neighborhood: "",
    });
    await fetchCities(selectedState);
  };

  const handleCitySelection = (e) => {
    const selectedCity = e.target.value;
    onChange({
      ...userData,
      office_city: selectedCity,
      office_city_with_state: `${selectedCity}, ${userData.office_state}`,
      office_neighborhood: "",
    });
    fetchNeighborhoods(selectedCity);
  };

  const handleGetPreferredTimes = (selectedDays) => {
    const preferredContactTiming = Object.entries(selectedDays).map(([day, data]) => ({
      name: day,
      checked: data.checked,
      startTime: data.startTime,
      endTime: data.endTime,
    }));
    onChange({ ...userData, preferred_contact_timing: preferredContactTiming });
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      {/* Contact Info */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          name="first_name"
          placeholder={"Enter First Name"}
          value={userData.first_name || ""}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors.first_name}
          width="w-full md:w-1/3"
        />
        <DynamicInput
          label="Last Name"
          name="last_name"
          placeholder={"Enter Last Name"}
          value={userData?.last_name}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors.last_name}
          width="w-full md:w-1/3"
        />
        <DynamicInput
          label="Contact Number"
          name="phone_number"
          placeholder={"Enter Contact Number"}
          value={formatPhoneNumberToText(userData?.phone_number)}
          onChange={handleInputChange}
          disabled={!isEditable}
          width="w-full md:w-1/3"
        />
      </div>

      {/* Email / Company / License */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Email Address"
          name="email"
          placeholder={"Enter Email Address"}
          value={userData?.email}
          onChange={handleInputChange}
          error={formErrors.email}
          // disabled={!userData?.new}
          disabled={!isEditable}
          width="w-full md:w-1/3"
        />
        <DynamicInput
          label="Company Name"
          name="company_name"
          placeholder={"Enter Company Name"}
          value={userData?.company_name}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors.company_name}
          width="w-full md:w-1/3"
        />
        <DynamicInput
          label="State License Number"
          name="state_license_number"
          type="number"
          placeholder={"Enter State License Number"}
          value={userData.state_license_number || ""}
          onChange={handleInputChange}
          disabled={!isEditable}
          width="w-full md:w-1/3"
        />
      </div>

      {/* Credential Expiry */}
      <DynamicInput
        label="Credential Expiration Date"
        name="credential_expiration_date"
        type="date"
        value={userData.credential_expiration_date?.slice(0, 10) || ""}
        onChange={handleInputChange}
        disabled={!isEditable}
        width="w-full md:w-1/3"
      />

      {/* Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Office Address</h6>
        <div className="flex flex-row gap-5">
          {/* State & Zip */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="office_state"
              value={userData.office_state || ""}
              onChange={handleStateSelection}
              options={
                isLoadingStates
                  ? [{ value: "", label: "Loading..." }]
                  : states.map((state) => ({ value: state, label: state }))
              }
              error={formErrors.office_state}
              width="w-full md:w-1/2"
              disabled={!isEditable || isLoadingStates}
            />
            <DynamicInput
              label="Zip Code"
              name="office_zipcode"
              type="number"
              placeholder={"Enter Zip Code"}
              value={userData.office_zipcode || ""}
              onChange={handleInputChange}
              maxLength={5}
              disabled={!userData.office_state || !isEditable}
              width="w-full md:w-1/2"
            />
          </div>

          {/* City & Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="office_city"
              placeholder={"Select City"}
              value={userData.office_city || ""}
              onChange={handleCitySelection}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : cities.map((city) => ({ value: city, label: city }))
              }
              error={formErrors.office_city}
              width="w-full md:w-1/2"
              disabled={!userData.office_state || !isEditable || isLoadingCities}
            />
            <DynamicDropdown
              label="Neighborhood"
              name="office_neighborhood"
              placeholder={"Select Neighborhood"}
              value={userData.office_neighborhood || ""}
              onChange={handleInputChange}
              options={
                isLoadingNeighborhoods
                  ? [{ value: "", label: "Loading..." }]
                  : neighborhoods.map((hood) => ({ value: hood, label: hood }))
              }
              error={formErrors.office_neighborhood}
              width="w-full md:w-1/2"
              disabled={!userData.office_city || !isEditable}
            />
          </div>

          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="office_street_address"
            placeholder={"Enter Street Address"}
            value={userData.office_street_address || ""}
            onChange={handleInputChange}
            disabled={!userData.office_neighborhood || !isEditable}
            width="w-full md:w-1/3"
          />
        </div>
      </div>

      {/* Preferred Contact Time */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Preferred Time of Contact</h6>
        {userData.preferred_contact_timing && (
          <PreferredContactTimeTable
            onGetPreferredTimes={handleGetPreferredTimes}
            initialData={userData.preferred_contact_timing}
            isEditable={isEditable}
          />
        )}
      </div>
    </div>
  );
};

export default BasicInformationForm;
