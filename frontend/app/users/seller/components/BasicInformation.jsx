import React, { useState, useEffect } from "react";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  CustomCheckbox,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import { PreferredContactTimeTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services.js";

const services = new Service();

const BasicInformationForm = ({
  userData: initialUserData,
  onChange,
  formErrors,
  isEditable,
}) => {
  const [userData, setUserData] = useState(initialUserData || {});
  const [states, setStates] = useState([]);
  const [citiesCurrent, setCitiesCurrent] = useState([]);
  const [citiesPermanent, setCitiesPermanent] = useState([]);
  const [citiesMailing, setCitiesMailing] = useState([]);
  const [currentNeighborhoods, setCurrentNeighborhoods] = useState([]);
  const [permanentNeighborhoods, setPermanentNeighborhoods] = useState([]);
  const [mailingNeighborhoods, setMailingNeighborhoods] = useState([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [error, setError] = useState(null);
  const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState(false);

  useEffect(() => {
    setUserData(initialUserData);
  }, [initialUserData]);

  // Get cities for each address type when their state changes
  useEffect(() => {
    if (userData?.current_state) {
      fetchCities(userData.current_state, "current");
    }
    if (userData?.permanent_state) {
      fetchCities(userData.permanent_state, "permanent");
    }
    if (userData?.mailing_state) {
      fetchCities(userData.mailing_state, "mailing");
    }
  }, [userData?.current_state, userData?.permanent_state, userData?.mailing_state]);

  // Get neighborhoods for each address type when their city changes
  useEffect(() => {
    if (userData?.current_city) {
      fetchNeighborhoods(userData.current_city, "current");
    }
    if (userData?.permanent_city) {
      fetchNeighborhoods(userData.permanent_city, "permanent");
    }
    if (userData?.mailing_city) {
      fetchNeighborhoods(userData.mailing_city, "mailing");
    }
    // eslint-disable-next-line
  }, [userData?.current_city, userData?.permanent_city, userData?.mailing_city]);

  // Format phone number for display as (XXX) XXX-XXXX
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

  // Convert phone number to raw digits for storing in state
  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    const cleaned = phoneNumberText.replace(/\D/g, "");
    return cleaned;
  };

  const handleInputChange = (e) => {
    const { name, checked, value, type } = e.target;
    let updatedData = { ...userData };

    if (name === "phone_number") {
      const rawValue = formatPhoneNumberToNumber(value);
      updatedData[name] = rawValue;
    } else {
      updatedData[name] = type === "checkbox" ? checked : value;
    }

    // Handle use_current_for_mailing
    if (name === "use_current_for_mailing") {
      if (checked) {
        updatedData = {
          ...updatedData,
          mailing_state: userData.current_state,
          mailing_zipcode: userData.current_zipcode,
          mailing_city: userData.current_city,
          mailing_neighborhood: userData.current_neighborhood,
          mailing_street_addres: userData.current_street_addres,
          mailing_city_with_state: userData.current_city_with_state,
        };
      } else {
        updatedData = {
          ...updatedData,
          mailing_state: "",
          mailing_zipcode: "",
          mailing_city: "",
          mailing_neighborhood: "",
          mailing_street_addres: "",
          mailing_city_with_state: "",
        };
      }
    }

    // Handle use_current_for_permanent
    if (name === "use_current_for_permanent") {
      if (checked) {
        updatedData = {
          ...updatedData,
          permanent_state: userData.current_state,
          permanent_zipcode: userData.current_zipcode,
          permanent_city: userData.current_city,
          permanent_neighborhood: userData.current_neighborhood,
          permanent_street_addres: userData.current_street_addres,
          permanent_city_with_state: userData.current_city_with_state,
        };
      } else {
        updatedData = {
          ...updatedData,
          permanent_state: "",
          permanent_zipcode: "",
          permanent_city: "",
          permanent_neighborhood: "",
          permanent_street_addres: "",
          permanent_city_with_state: "",
        };
      }
    }

    setUserData(updatedData);
    onChange(updatedData);
  };

  // Fetch states
  useEffect(() => {
    const fetchStates = async () => {
      setIsLoadingStates(true);
      setError(null);
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          "states=true"
        );
        if (!response.status) {
          throw new Error("Failed to fetch states");
        }
        setStates(response?.data || []);
      } catch (err) {
        console.error("Error fetching states:", err);
        setError("Failed to fetch states. Please try again.");
      } finally {
        setIsLoadingStates(false);
      }
    };

    fetchStates();
  }, []);

  const fetchCities = async (state, addressType) => {
    setIsLoadingCities(true);
    setError(null);

    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        `states=${state}&cities=true`
      );
      if (!response.status) {
        throw new Error("Failed to fetch cities");
      }
      switch (addressType) {
        case "current":
          setCitiesCurrent(response?.data || []);
          break;
        case "permanent":
          setCitiesPermanent(response?.data || []);
          break;
        case "mailing":
          setCitiesMailing(response?.data || []);
          break;
        default:
          break;
      }
    } catch (err) {
      console.error("Error fetching cities:", err);
      setError("Failed to fetch cities. Please try again.");
    } finally {
      setIsLoadingCities(false);
    }
  };

  const fetchNeighborhoods = async (city, addressType) => {
    setIsLoadingNeighborhoods(true);
    try {
      const response = await services.get("user/get-neighborhood?", `city=${city}`);
      if (response.status) {
        switch (addressType) {
          case "current":
            setCurrentNeighborhoods(response.data || []);
            break;
          case "permanent":
            setPermanentNeighborhoods(response.data || []);
            break;
          case "mailing":
            setMailingNeighborhoods(response.data || []);
            break;
          default:
            break;
        }
      }
    } finally {
      setIsLoadingNeighborhoods(false);
    }
  };

  const handleStateSelection = async (event, addressType) => {
    const selectedState = event.target.value;

    if (addressType === "current") {
      setUserData((prevData) => {
        const updatedData = {
          ...prevData,
          current_state: selectedState,
          current_city: "",
          current_city_with_state: "",
          current_neighborhood: "",
          current_street_addres: "",
        };
        setCurrentNeighborhoods([]); // Reset neighborhoods
        return updatedData;
      });
      await fetchCities(selectedState, "current");
    } else if (addressType === "permanent") {
      setUserData((prevData) => {
        const updatedData = {
          ...prevData,
          permanent_state: selectedState,
          permanent_city: "",
          permanent_city_with_state: "",
          permanent_neighborhood: "",
          permanent_street_addres: "",
        };
        setPermanentNeighborhoods([]); // Reset neighborhoods
        return updatedData;
      });
      await fetchCities(selectedState, "permanent");
    } else if (addressType === "mailing") {
      setUserData((prevData) => {
        const updatedData = {
          ...prevData,
          mailing_state: selectedState,
          mailing_city: "",
          mailing_city_with_state: "",
          mailing_neighborhood: "",
          mailing_street_addres: "",
        };
        setMailingNeighborhoods([]); // Reset neighborhoods
        return updatedData;
      });
      await fetchCities(selectedState, "mailing");
    }
  };

  const handleCitySelection = (event, addressType) => {
    const selectedCity = event.target.value;

    setUserData((prevData) => {
      let updatedData;
      if (addressType === "current") {
        updatedData = {
          ...prevData,
          current_city: selectedCity,
          current_city_with_state: `${selectedCity}, ${prevData.current_state}`,
          current_neighborhood: "",
          current_street_addres: "",
        };
        setCurrentNeighborhoods([]); // Reset neighborhoods
      } else if (addressType === "permanent") {
        updatedData = {
          ...prevData,
          permanent_city: selectedCity,
          permanent_city_with_state: `${selectedCity}, ${prevData.permanent_state}`,
          permanent_neighborhood: "",
          permanent_street_addres: "",
        };
        setPermanentNeighborhoods([]); // Reset neighborhoods
      } else if (addressType === "mailing") {
        updatedData = {
          ...prevData,
          mailing_city: selectedCity,
          mailing_city_with_state: `${selectedCity}, ${prevData.mailing_state}`,
          mailing_neighborhood: "",
          mailing_street_addres: "",
        };
        setMailingNeighborhoods([]); // Reset neighborhoods
      }

      return updatedData;
    });

    fetchNeighborhoods(selectedCity, addressType);
  };

  const handleGetPreferredTimes = (selectedDays) => {
    const preferredContactTiming = Object.entries(selectedDays).map(
      ([day, data]) => ({
        name: day,
        checked: data.checked,
        startTime: data.startTime,
        endTime: data.endTime,
      })
    );
    userData.preferred_contact_timing = preferredContactTiming;
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      {/* First Name, Last Name and Company Name*/}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="First Name"
          type="text"
          name="first_name"
          disabled={!isEditable}
          value={userData?.first_name}
          onChange={handleInputChange}
          error={formErrors.first_name}
          width="w-full md:w-1/3"
          placeholder="Enter First Name"
          required={true}
        />

        <DynamicInput
          label="Last Name"
          type="text"
          name="last_name"
          value={userData?.last_name}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors?.last_name}
          width="w-full md:w-1/3"
          placeholder="Enter Last Name"
          required={true}
        />
        <DynamicInput
          label="Company Name"
          type="text"
          name="company_name"
          value={userData?.company_name || ""}
          disabled={!isEditable}
          onChange={handleInputChange}
          error={formErrors.company_name}
          width="w-full md:w-1/3"
          placeholder="Enter Company Name"
        />
      </div>

      {/* Company Title, Contact Number, Email Address */}
      <div className="flex flex-row gap-5">
        <DynamicInput
          label="Company Title"
          type="text"
          name="company_title"
          value={userData?.company_title}
          onChange={handleInputChange}
          placeholder="Enter Company Title"
          width="w-full md:w-1/3"
          // disabled={!userData?.company_name}
          disabled={!isEditable}
          required={!!userData?.company_name}
          error={formErrors.company_title}
        />

        <DynamicInput
          label="Primary Contact Number"
          type="text"
          name="phone_number"
          disabled={!isEditable}
          value={formatPhoneNumberToText(userData?.phone_number)}
          onChange={handleInputChange}
          placeholder="Enter Primary Contact Number"
          width="w-full md:w-1/3"
          required={true}
        />
        <DynamicInput
          label="Primary Email Address"
          type="email"
          name="email"
          value={userData?.email}
          onChange={handleInputChange}
          disabled={!userData?.new}
          placeholder="Enter Primary Email Address"
          width="w-full  md:w-1/3"
        />
      </div>

      {/* Current Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Current Address</h6>

        <div className="flex flex-row gap-5">
          {/* State and Zip Code */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="current_state"
              value={userData?.current_state}
              onChange={(e) => handleStateSelection(e, "current")}
              options={
                isLoadingStates
                  ? [{ value: "", label: "Loading..." }]
                  : states.map((state) => ({
                      value: state,
                      label: state,
                    }))
              }
              error={formErrors.state}
              width="w-full md:w-1/2"
              disabled={isLoadingStates || !isEditable}
              required={true}
            />

            <DynamicInput
              label={"Zip Code"}
              type="number"
              name="current_zipcode"
              value={userData?.current_zipcode}
              onChange={handleInputChange}
              maxLength={5}
              placeholder={"Enter Zip Code"}
              error={formErrors.zipCode}
              width="w-full md:w-1/2"
              disabled={!isEditable || !userData?.current_state}
              required={true}
            />
          </div>

          {/* City and Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="current_city"
              value={userData?.current_city}
              onChange={(e) => handleCitySelection(e, "current")}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : citiesCurrent.map((city) => ({
                      value: city,
                      label: city,
                    }))
              }
              error={formErrors.city}
              width="w-full md:w-1/2"
              disabled={
                !isEditable ||
                isLoadingCities ||
                !userData?.current_zipcode
              }
              required={true}
            />

            <DynamicDropdown
              label="Neighborhood"
              name="current_neighborhood"
              value={userData?.current_neighborhood}
              onChange={handleInputChange}
              options={
                isLoadingNeighborhoods
                  ? [{ value: "", label: "Loading..." }]
                  : currentNeighborhoods.map((hood) => ({ value: hood, label: hood }))
              }
              error={formErrors.current_neighborhood}
              width="w-full md:w-1/2"
              disabled={!isEditable || !userData?.current_city || isLoadingNeighborhoods}
              required={true}
            />
          </div>
          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="current_street_addres"
            value={userData?.current_street_addres}
            onChange={handleInputChange}
            placeholder="Enter Street Address"
            error={formErrors.street_address}
            width="w-full md:w-1/3"
            disabled={!isEditable || !userData?.current_neighborhood}
            required={true}
          />
        </div>
      </div>

      {/* Permanent Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Permanent Address</h6>

        <div className="flex flex-row gap-5">
          {/* State and Zip Code */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="permanent_state"
              value={userData?.permanent_state}
              onChange={(e) => handleStateSelection(e, "permanent")}
              options={
                isLoadingStates
                  ? [{ value: "", label: "Loading..." }]
                  : states.map((state) => ({
                      value: state,
                      label: state,
                    }))
              }
              error={formErrors.state}
              width="w-full md:w-1/2"
              // disabled={
              //   isLoadingStates ||
              //   !!userData?.use_current_for_permanent ||
              //   !isEditable
              // }
                 disabled={isLoadingStates || !isEditable}
            />

            <DynamicInput
              label={"Zip Code"}
              type="number"
              id="permanent_zipcode"
              name="permanent_zipcode"
              value={userData?.permanent_zipcode}
              maxLength={5}
              onChange={handleInputChange}
              placeholder="Enter Zip Code"
              width="w-full md:w-1/2"
            //   disabled={!isEditable && !userData?.new}
            // />
               disabled={!isEditable || !userData?.permanent_state}
              required={true}
            />
          </div>

          {/* City and Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="permanent_city"
              value={userData?.permanent_city}
              onChange={(e) => handleCitySelection(e, "permanent")}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : citiesPermanent.map((city) => ({
                      value: city,
                      label: city,
                    }))
              }
              error={formErrors.city}
              width="w-full md:w-1/2"
              disabled={
                !isEditable ||
                isLoadingCities ||
                !userData?.permanent_zipcode
              }
            />

            <DynamicDropdown
              label="Neighborhood"
              name="permanent_neighborhood"
              value={userData?.permanent_neighborhood}
              onChange={handleInputChange}
              options={
                isLoadingNeighborhoods
                  ? [{ value: "", label: "Loading..." }]
                  : permanentNeighborhoods.map((hood) => ({ value: hood, label: hood }))
              }
              error={formErrors.permanent_neighborhood}
              width="w-full md:w-1/2"
                disabled={!isEditable || !userData?.permanent_city || isLoadingNeighborhoods}
              required={true}
            />
           
          </div>

          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="permanent_street_addres"
            value={userData?.permanent_street_addres}
            onChange={handleInputChange}
            placeholder="Enter Street Address"
            error={formErrors.permanent_street_addres}
            width="w-full md:w-1/3"
           disabled={!isEditable || !userData?.permanent_neighborhood}
          />
        </div>
        {/* Checkbox for Permanent Address */}
        <CustomCheckbox
          label="Use Current Address for Permanent Address"
          id="use_current_for_permanent"
          name="use_current_for_permanent"
          checked={userData?.use_current_for_permanent}
          onChange={handleInputChange}
        />
      </div>

      {/* Mailing Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Mailing Address</h6>

        <div className="flex flex-row gap-5">
          {/* State and Zip Code */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="mailing_state"
              value={userData?.mailing_state}
              onChange={(e) => handleStateSelection(e, "mailing")}
              options={
                isLoadingStates
                  ? [{ value: "", label: "Loading..." }]
                  : states.map((state) => ({
                      value: state,
                      label: state,
                    }))
              }
              error={formErrors.state}
              width="w-full md:w-1/2"
              // disabled={
              //   isLoadingStates ||
              //   !!userData?.use_current_for_mailing ||
              //   !isEditable
              // }
                 disabled={isLoadingStates || !isEditable}
            />

            <DynamicInput
              label="Zip Code"
              type="number"
              name="mailing_zipcode"
              value={userData?.mailing_zipcode}
              maxLength={5}
              onChange={handleInputChange}
              placeholder="Enter Zip Code"
              width="w-full md:w-1/2"
              
               disabled={!isEditable || !userData?.mailing_state}
              required={true}
            />
          </div>

          {/* City and Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="mailing_city"
              value={userData?.mailing_city}
              onChange={(e) => handleCitySelection(e, "mailing")}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : citiesMailing.map((city) => ({
                      value: city,
                      label: city,
                    }))
              }
              error={formErrors.city}
              width="w-full md:w-1/2"
              // disabled={
              //   (!isEditable && !userData?.new) ||
              //   isLoadingCities ||
              //   !userData?.mailing_state ||
              //   !!userData?.use_current_for_mailing
              // }
                disabled={
                !isEditable ||
                isLoadingCities ||
                !userData?.mailing_zipcode
              }
            />

            <DynamicDropdown
              label="Neighborhood"
              name="mailing_neighborhood"
              value={userData?.mailing_neighborhood}
              onChange={handleInputChange}
              options={
                isLoadingNeighborhoods
                  ? [{ value: "", label: "Loading..." }]
                  : mailingNeighborhoods.map((hood) => ({ value: hood, label: hood }))
              }
              error={formErrors.mailing_neighborhood}
              width="w-full md:w-1/2"
                disabled={!isEditable || !userData?.mailing_city || isLoadingNeighborhoods}
              required={true}
            />
          
          </div>

          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="mailing_street_addres"
            value={userData?.mailing_street_addres}
            onChange={handleInputChange}
            placeholder="Enter Street Address"
            error={formErrors.mailing_street_addres}
            width="w-full md:w-1/3"
            disabled={!isEditable || !userData?.mailing_neighborhood}
          />
        </div>
        {/* Checkbox for Mailing Address */}
        <CustomCheckbox
          label={"Use Current Address for Mailing Address"}
          id="use_current_for_mailing"
          name="use_current_for_mailing"
          checked={userData?.use_current_for_mailing}
          onChange={handleInputChange}
        />
      </div>

      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>
          Preferred Time of Contact
        </h6>
        {userData?.preferred_contact_timing ? (
          <PreferredContactTimeTable
            onGetPreferredTimes={handleGetPreferredTimes}
            initialData={userData?.preferred_contact_timing}
            isEditable={isEditable}
          />
        ) : null}
      </div>
    </div>
  );
};

export default BasicInformationForm;
