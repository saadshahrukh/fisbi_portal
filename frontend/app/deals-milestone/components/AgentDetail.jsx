import React, { useState, useEffect } from "react";
import { MdOutlineSearch } from "react-icons/md";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import Service from "@/app/lib/services/api.services";

const AgentDetail = ({ userData: initialUserData, onChange, formErrors }) => {
  const services = new Service();
  const user_id = "67213ca0c2e600ab2cea9281"; // localStorage.getItem("id")
  const deal_id = new URLSearchParams(window.location.search).get("id");

  const [userData, setUserData] = useState(initialUserData || {});
  const [sellerAgentData, setSellerAgentData] = useState({});
  const [buyerAgentData, setBuyerAgentData] = useState({});
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  // Fetch Agent Data if deal_id exists
  useEffect(() => {
    if (deal_id) {
      const fetchAgent = async () => {
        try {
          const result = await services.get(
            `/user/get-deal-agent?userId=${user_id}&dealId=${deal_id}`
          );
          if (result?.status) {
            setSellerAgentData(result.seller_agent);
            setBuyerAgentData(result.buyer_agent);
          } else {
            throw new Error(result?.message || "Unable to fetch data.");
          }
        } catch (error) {
          console.error(
            error.message || "There was an issue retrieving the data."
          );
        }
      };
      fetchAgent();
    }
  }, [user_id, deal_id]);

  // Log agent data when updated
  useEffect(() => {
    console.log("Seller Agent Data Updated: ", sellerAgentData);
    console.log("Buyer Agent Data Updated: ", buyerAgentData);
  }, [sellerAgentData, buyerAgentData]);

  // Load states on component mount
  useEffect(() => {
    const loadStates = async () => {
      setIsLoadingStates(true);
      const fetchedStates = ["California", "New York", "Texas"];
      setStates(fetchedStates);
      setIsLoadingStates(false);
    };

    loadStates();
  }, []);

  // Load cities based on selected state
  const loadCities = async (state) => {
    setIsLoadingCities(true);
    const fetchedCities =
      state === "California"
        ? ["Los Angeles", "San Francisco"]
        : ["Houston", "Dallas"];
    setCities(fetchedCities);
    setIsLoadingCities(false);
  };

  // Handle input change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    const updatedData = { ...userData, [name]: value };
    setUserData(updatedData);
    onChange && onChange(updatedData);
  };

  // Handle state selection
  const handleStateSelection = (selectedState) => {
    if (selectedState !== userData.office_state) {
      const updatedData = { ...userData, office_state: selectedState };
      setUserData(updatedData);
      onChange && onChange(updatedData);
      loadCities(selectedState);
    }
  };

  // Handle city selection
  const handleCitySelection = (selectedCity) => {
    if (selectedCity !== userData.office_city) {
      const updatedData = { ...userData, office_city: selectedCity };
      setUserData(updatedData);
      onChange && onChange(updatedData);
    }
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Buyer Agent</h6>
        <div className="flex flex-row gap-5">
          <DynamicInput
            label="Agent's Name"
            type="text"
            name="agent_name"
            value={`${buyerAgentData?.first_name || ""} ${
              buyerAgentData?.last_name || ""
            }`}
            onChange={handleInputChange}
            error={formErrors?.agent_name}
            width="w-full md:w-1/3"
            placeholder="Enter Agent's Name"
            icon={<MdOutlineSearch />}
            disabled
          />
          <DynamicInput
            label="License Number"
            type="text"
            name="license_number"
            value={buyerAgentData?.state_license_number || ""}
            onChange={handleInputChange}
            error={formErrors?.state_license_number}
            width="w-full md:w-1/3"
            placeholder="Enter License Number"
            disabled
          />
          <DynamicInput
            label="Phone Number"
            type="text"
            name="phone_number"
            value={buyerAgentData?.phone_number || ""}
            onChange={handleInputChange}
            error={formErrors?.phone_number}
            width="w-full md:w-1/3"
            placeholder="Enter Phone Number"
            disabled
          />
        </div>
      </div>

      <DynamicInput
        label="Email Address"
        type="email"
        name="email"
        value={buyerAgentData?.email || ""}
        onChange={handleInputChange}
        placeholder="Enter Email Address"
        width="w-full md:w-1/3"
        disabled
      />

      {/* Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Office Address</h6>
        <div className="flex flex-row gap-5">
          {/* State and Zip Code */}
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
              error={formErrors?.office_state}
              width="w-full md:w-1/2"
              disabled={true}
            />

            <DynamicInput
              label="Zip Code"
              type="number"
              name="office_zipcode"
              value={userData.office_zipcode || ""}
              onChange={handleInputChange}
              placeholder="Enter Zip Code"
              error={formErrors?.office_zipcode}
              width="w-full md:w-1/2"
              disabled={!userData.office_state}
            />
          </div>

          {/* City and Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="office_city"
              value={userData.office_city || ""}
              onChange={handleCitySelection}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : cities.map((city) => ({ value: city, label: city }))
              }
              error={formErrors?.office_city}
              width="w-full md:w-1/2"
              disabled={isLoadingCities || !userData.office_state}
            />

            <DynamicDropdown
              label="Neighborhood"
              name="office_neighborhood"
              value={userData.office_neighborhood || ""}
              onChange={handleInputChange}
              options={[
                { label: "Beacon Hill", value: "Beacon Hill" },
                { label: "Fells Point", value: "Fells Point" },
                { label: "Wicker Park", value: "Wicker Park" },
                { label: "North Beach", value: "North Beach" },
                { label: "Greenwich Village", value: "Greenwich Village" },
              ]}
              error={formErrors?.office_neighborhood}
              width="w-full md:w-1/2"
              disabled={!userData.office_city}
            />
          </div>

          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="office_street_address"
            value={userData.office_street_address || ""}
            onChange={handleInputChange}
            placeholder="Enter Street Address"
            error={formErrors?.office_street_address}
            width="w-full md:w-1/3"
            disabled={!userData.office_neighborhood}
          />
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Seller Agent</h6>
        <div className="flex flex-row gap-5">
          <DynamicInput
            label="Agent's Name"
            type="text"
            name="first_name"
            value={
              `${sellerAgentData?.first_name || ""} ${
                sellerAgentData?.last_name | ""
              }` || ""
            }
            onChange={handleInputChange}
            error={formErrors?.first_name}
            disabled={true}
            width="w-full md:w-1/3"
            placeholder="Enter Agent's Name"
            icon={<MdOutlineSearch />}
          />
          <DynamicInput
            label="License Number"
            type="text"
            name="state_license_number"
            value={sellerAgentData?.state_license_number || ""}
            onChange={handleInputChange}
            error={formErrors?.state_license_number}
            disabled={true}
            width="w-full md:w-1/3"
            placeholder="Enter License Number"
          />
          <DynamicInput
            label="Phone Number"
            type="text"
            name="phone_number"
            value={sellerAgentData?.phone_number || ""}
            onChange={handleInputChange}
            error={formErrors?.phone_number}
            disabled={true}
            width="w-full md:w-1/3"
            placeholder="Enter Phone Number"
          />
        </div>
      </div>
      <DynamicInput
        label="Email Address"
        type="email"
        name="email"
        value={sellerAgentData.email || ""}
        onChange={handleInputChange}
        placeholder="Enter Email Address"
        width="w-full md:w-1/3"
        disabled={true}
      />
      {/* Address */}
      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Office Address</h6>
        <div className="flex flex-row gap-5">
          {/* State and Zip Code */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="office_state"
              value={sellerAgentData.state || ""}
              onChange={handleStateSelection}
              options={
                isLoadingStates
                  ? [{ value: "", label: "Loading..." }]
                  : states.map((state) => ({ value: state, label: state }))
              }
              error={formErrors?.state}
              width="w-full md:w-1/2"
              // disabled={isLoadingStates}
              disabled={true}
            />

            <DynamicInput
              label="Zip Code"
              type="number"
              name="office_zipcode"
              value={sellerAgentData.office_zipcode || ""}
              onChange={handleInputChange}
              placeholder="Enter Zip Code"
              error={formErrors?.office_zipcode}
              width="w-full md:w-1/2"
              disabled={!userData.office_state}
            />
          </div>

          {/* City and Neighborhood */}
          <div className="flex flex-row gap-2.5 w-full md:w-1/3">
            <DynamicDropdown
              label="City"
              name="city"
              value={sellerAgentData.city || ""}
              onChange={handleCitySelection}
              options={
                isLoadingCities
                  ? [{ value: "", label: "Loading..." }]
                  : cities.map((city) => ({ value: city, label: city }))
              }
              error={formErrors?.office_city}
              width="w-full md:w-1/2"
              disabled={isLoadingCities || !userData.office_state}
            />

            <DynamicDropdown
              label="Neighborhood"
              name="office_neighborhood"
              value={sellerAgentData.neighborhood || ""}
              onChange={handleInputChange}
              options={[
                { label: "Beacon Hill", value: "Beacon Hill" },
                { label: "Fells Point", value: "Fells Point" },
                { label: "Wicker Park", value: "Wicker Park" },
                { label: "North Beach", value: "North Beach" },
                { label: "Greenwich Village", value: "Greenwich Village" },
              ]}
              error={formErrors?.office_neighborhood}
              width="w-full md:w-1/2"
              disabled={!userData.office_city}
            />
          </div>

          {/* Street Address */}
          <DynamicInput
            label="Street Address"
            name="office_street_address"
            value={sellerAgentData.office_street_address || ""}
            onChange={handleInputChange}
            placeholder="Enter Street Address"
            error={formErrors?.office_street_address}
            width="w-full md:w-1/3"
            disabled={!userData.office_neighborhood}
          />
        </div>
      </div>
    </div>
  );
};

export default AgentDetail;
