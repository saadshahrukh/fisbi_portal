import React, { useState, useEffect, useCallback} from "react";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  DynamicDropdown,
  DynamicFields,
} from "@/app/components/DynamicComponents";
import { PreferredContactTimeTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const BasicInformationForm = ({
  userData,
  onChange,
  formErrors,
  isEditable,
   isEmailEditable,
}) => {
  // const [userData, setUserData] = useState({
  //   ...initialUserData,
  //   msa: initialUserData?.msa || [],
  // });
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [Neighborhood, setNeighborhood] = useState([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [isLoadingNeighborhood, setIsLoadingNeighborhood] = useState(false);
  const [error, setError] = useState(null);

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
      setError(null);
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          "states=true"
        );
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
    if (userData?.state) fetchCities(userData.state);
  }, [userData?.state]);

  useEffect(() => {
    if (userData?.city) fetchNeighborhood(userData.city);
  }, [userData?.city]);

  const fetchCities = async (state) => {
    setIsLoadingCities(true);
    setError(null);
    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        `states=${state}&cities=true`
      );
      if (!response.status) throw new Error("Failed to fetch cities");
      setCities(response.data || []);
    } catch (err) {
      console.error("Error fetching cities:", err);
      setError("Failed to fetch cities. Please try again.");
    } finally {
      setIsLoadingCities(false);
    }
  };

  const fetchNeighborhood = async (city) => {
    setIsLoadingNeighborhood(true);
    setError(null);
    try {
      const response = await services.get(
        "user/get-neighborhood?",
        `city=${city}`
      );
      if (!response.status) throw new Error("Failed to fetch neighborhood");
      setNeighborhood(response.data || []);
    } catch (err) {
      console.error("Error fetching neighborhood:", err);
      setError("Failed to fetch neighborhood. Please try again.");
    } finally {
      setIsLoadingNeighborhood(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedValue = name === "phone_number" ? formatPhoneNumberToNumber(value) : value;
    onChange({ ...userData, [name]: updatedValue });
  };

  const handleStateSelection = useCallback(async (e) => {
    const selectedState = e.target.value;
    const updated = { ...userData, state: selectedState, city: "", city_with_state: "" };
    onChange(updated);
    await fetchCities(selectedState);
  }, [userData, onChange]);

  const handleCitySelection = useCallback((e) => {
    const selectedCity = e.target.value;
    const updated = {
      ...userData,
      city: selectedCity,
      city_with_state: `${selectedCity}, ${userData.state}`,
    };
    onChange(updated);
  }, [userData, onChange]);

  const handleGetPreferredTimes = (selectedDays) => {
    const preferredContactTiming = Object.entries(selectedDays).map(([day, data]) => ({
      name: day,
      checked: data.checked,
      startTime: data.startTime,
      endTime: data.endTime,
    }));
    onChange({ ...userData, preferred_contact_timing: preferredContactTiming });
  };

  const handleMsaChange = (updatedList) => {
    const msaList = updatedList.filter((item) => item.name && item.link).map((item) => ({ state: item.name, neighborhood: item.link }));
    const updated = { ...userData, msa: msaList };
    onChange(userData);
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      {/* Basic fields */}
      <div className="flex flex-row gap-5">
        <DynamicInput label="First Name" name="first_name" value={userData.first_name} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.first_name} width="w-full md:w-1/3" placeholder="Enter First Name" />
        <DynamicInput label="Last Name" name="last_name" value={userData.last_name} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.last_name} width="w-full md:w-1/3" placeholder="Enter Last Name" />
        <DynamicInput label="Contact Number" name="phone_number" value={formatPhoneNumberToText(userData.phone_number)} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.phone_number} width="w-full md:w-1/3" placeholder="Enter Contact Number" />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput label="Email Address" name="email" value={userData.email} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.email} width="w-full md:w-1/3" placeholder="Enter Email Address" />
        <DynamicInput label="Years of Experience" name="experience" type="number" value={userData.experience} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.experience} width="w-full md:w-1/3" placeholder="Enter years of experience" />
        <DynamicInput label="State License Number" type="number"  name="state_license_number" value={userData.state_license_number} onChange={handleInputChange} disabled={!isEditable} width="w-full md:w-1/3" placeholder="Enter License Number" />
      </div>

      <div className="flex flex-row gap-5">
        <DynamicInput label="Credential Expiration Date" name="credential_expiration_date" type="date" value={userData.credential_expiration_date?.slice(0, 10) || ""} onChange={handleInputChange} disabled={!isEditable} error={formErrors?.credential_expiration_date} width="w-full md:w-1/3" placeholder="Select Date" />
        <DynamicDropdown
          label="Timezone"
          name="time_zone"
          value={userData.time_zone}
          onChange={handleInputChange}
          options={["Eastern", "Central", "Mountain", "Pacific", "UTC"].map((tz) => ({ value: tz, label: `${tz} Time` }))}
          disabled={!isEditable}
          required
          width="w-full md:w-1/3"
          error={formErrors?.time_zone}
        />
      </div>

      {/* Address Section */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Office Address</h6>
        <div className="flex flex-row gap-5">
          <DynamicDropdown
            label="State"
            name="state"
            value={userData?.state}
            onChange={handleStateSelection}
            options={
              isLoadingStates
                ? [{ value: "", label: "Loading..." }]
                : states.map((s) => ({ value: s, label: s }))}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            error={formErrors?.state}
          />
          <DynamicInput
            label="Zip Code"
            type="number"
            name="zipcode"
            value={userData?.zipcode}
            onChange={handleInputChange}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            maxLength={5}
            placeholder="Enter Zip Code"
            error={formErrors?.zipcode}
          />
        </div>
        <div className="flex flex-row gap-5">
          <DynamicDropdown
            label="City"
            name="city"
            value={userData?.city}
            onChange={handleCitySelection}
            options={
              isLoadingCities
                ? [{ value: "", label: "Loading..." }]
                : cities.map((c) => ({ value: c, label: c }))}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            error={formErrors?.city} />
          <DynamicDropdown
            label="Neighborhood"
            name="neighborhood"
            value={userData?.neighborhood}
            onChange={handleInputChange}
            options={
              isLoadingNeighborhood
                ? [{ value: "", label: "Loading..." }]
                : Neighborhood.map((city, index) => ({
                  value: city,
                  label: city,
                }))}
            disabled={!isEditable}
            width="w-full md:w-1/2"
            error={formErrors?.neighborhood}
          />
        </div>
        <DynamicInput
          label="Street Address"
          name="street_address"
          value={userData?.street_address}
          onChange={handleInputChange}
          disabled={!isEditable}
          width="w-full"
          placeholder="Enter Street Address"
          error={formErrors?.street_address}
        />
      </div>

      {/* MSA Section */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Metropolitan Statistical Areas (MSAs)</h6>
        <DynamicFields
          value={(userData.msa || []).map(({ state, neighborhood }) => ({ name: state, link: neighborhood }))}
          name="msa"
          disabled={!isEditable}
          options={states}
          labelName="State"
          labelLink="Neighborhood"
          onFieldsChange={handleMsaChange}
        />
      </div>

      {/* Skills */}
      <DynamicInput label="Skills" name="skills" type="textarea" value={userData.skills || ""} onChange={handleInputChange} disabled={!isEditable} width="w-full" placeholder="List your skills" error={formErrors?.skills} />

      {/* Preferred Contact Times */}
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