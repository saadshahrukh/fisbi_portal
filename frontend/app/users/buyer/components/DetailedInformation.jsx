import React, { useState, useEffect } from "react";
import styles from "@/app/styles/styles";
import {
  DynamicInput,
  CustomCheckbox,
  CustomRadioButton,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const DetailedInformationForm = ({
  userData: initialUserData,
  onChange,
  formErrors,
  isEditable,
}) => {
  const [userData, setUserData] = useState(initialUserData || {});
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
      const [neighborhoods, setNeighborhoods] = useState([]);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
      const [isLoadingNeighborhoods, setIsLoadingNeighborhoods] = useState(false);
  const [error, setError] = useState(null);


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
        console.log("Fetched states:", response?.data); // Log states
      } catch (err) {
        console.error("Error fetching states:", err);
        setError("Failed to fetch states. Please try again.");
      } finally {
        setIsLoadingStates(false);
      }
    };

    fetchStates();
  }, []); // Empty dependency array means this effect runs once after initial render

  // Fetch cities based on selected state
  const fetchCities = async (state) => {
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
      setCities(response?.data || []);
      console.log("Fetched cities:", response?.data); // Log cities
    } catch (err) {
      console.error("Error fetching cities:", err);
      setError("Failed to fetch cities. Please try again.");
    } finally {
      setIsLoadingCities(false);
    }
  };


      useEffect(() => {
      if (userData?.buyer_id?.preferred_city) fetchNeighborhoods(userData?.buyer_id?.preferred_city);
    }, [userData?.buyer_id?.preferred_city]);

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
// add useEffect for preferred_city
useEffect(() => {
  if (initialUserData?.buyer_id?.preferred_state) {
    fetchCities(initialUserData.buyer_id.preferred_state);
  }
}, [initialUserData?.buyer_id?.preferred_state]);


  const handleStateSelection = async (event) => {
    const selectedState = event.target.value;
    console.log("Selected state:", selectedState);

    setUserData((prevData) => {
      const updatedData = {
        ...prevData,
        buyer_id: {
          ...prevData.buyer_id,
          preferred_state: selectedState,
          preferred_city: "",
          preferred_city_with_state: "",
                preferred_neighborhood: "",

        },
      };
      console.log("Updated userData after state selection:", updatedData);
      return updatedData;
    });

    await fetchCities(selectedState);
  };

  const handleCitySelection = (event) => {
    const selectedCity = event.target.value;
    console.log("Selected city:", selectedCity);

    setUserData((prevData) => {
      const updatedData = {
        ...prevData,
        buyer_id: {
          ...prevData.buyer_id,
          preferred_city: selectedCity,
          preferred_city_with_state: `${selectedCity}, ${prevData.buyer_id.preferred_state}`,
                preferred_neighborhood: "",
        },
      };
      console.log("Updated userData after city selection:", updatedData); // Log userData after city change
      return updatedData;
    });
  };

  const handleInputChange = (e) => {
    let { name, checked, value, type } = e.target;
    console.log(name, checked, value, type);
    
    if (name === "userData.buyer_id.range") {
      // Remove all non-numeric characters
      const numericValue = value.replace(/[^0-9]/g, "");
      // Convert to number or empty string
      value = numericValue === "" ? "" : parseInt(numericValue, 10);
    }
    const namePath = name.split(".");
    const updatedData = { ...userData };




    const setNestedValue = (obj, path, value) => {
      let current = obj;
      // console.log(obj, path, value);

      path.forEach((key, index) => {
        if (index !== 0) {
          if (index === path.length - 1) {
            current[key] = value;
          } else {
            if (!current[key]) {
              current[key] = {};
            }
            current = current[key];
          }
        }
      });
    };
    setNestedValue(
      updatedData,
      namePath,
      type === "checkbox" ? checked : checked ? JSON.parse(value) : value
    );
    if (
      name == "userData.buyer_id.source_of_fund.other" &&
      type == "checkbox" &&
      !checked
    ) {
      console.log(1);
      userData.buyer_id.source_of_fund.description = "";
    }
    setUserData(updatedData);
    onChange(updatedData);
  };
  const formatPhoneNumberToText = (phoneNumber) => {
    if (!phoneNumber) return "";
    const cleaned = phoneNumber.toString().replace(/\D/g, "");
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : cleaned;
  };
  const property_sub_type_options = {
    Retail: [
      "Bank",
      "Convenience Store",
      "Day Care/Nursary",
      "QSR/Fast Food",
      "Gas Station",
      "Grocery Store",
      "Pharmacy/Drug",
      "Restaurant",
      "Bar",
      "Storefront",
      "Shopping Center",
      "Auto Shop",
    ],
    Multifamily: [
      " Student Housing",
      "Single Family Rental Portfolio",
      "RV Park",
      "Appartment Building",
    ],

    Office: [
      " Traditional Office",
      "Executive Office",
      " Medical Office",
      "Creative Office",
    ],

    Industrial: [
      " Distribution",
      "Flex",
      "Warehouse",
      "R&D",
      "Manufacturing",
      "Refrigerated/Cold Storage",
    ],

    Hospitality: ["Hotel", "Motel", "Casino"],

    MixedUse: [],

    Land: [
      "Agricultural",
      "Residential",
      "Commercial",
      "Industrial",
      "Islands",
      " Farm",
      "Ranch",
      " Timber",
      "Hunting/Recreational",
    ],

    "Self Storage": [],
    "Mobile Home Park": [],
    "Senior Living": [],
    "Special Purpose": [
      "Telecom/Data Center",
      "Sports/Entertainment",
      "Marina",
      "Gold Course",
      "School",
      "Religious/Church",
      "Garage/Parking",
      "Car Wash",
      "Airport",
    ],
    "Note/Loan": [],

    "Business for Sale": ["Business Only", "Business and Building"],
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-col gap-5">
        {/* Property Type, Property Sub Type and Max Price Range */}
        <div className="flex flex-row w-full gap-5">
          <DynamicDropdown
            label="Property Type"
            name="userData.buyer_id.property_type"
            value={userData?.buyer_id?.property_type}
            onChange={handleInputChange}
            disabled={!isEditable}
            options={[
              { value: "Retail", label: "Retail" },
              { value: "Multifamily", label: "Multifamily" },
              { value: "Office", label: "Office" },
              { value: "Industrial", label: "Industrial" },
              { value: "Hospitality", label: "Hospitality" },
              { value: "Mixed Use", label: "Mixed Use" },
              { value: "Land", label: "Land" },
              { value: "Self Storage", label: "Self Storage" },
              { value: "Mobile Home Park", label: "Mobile Home Park" },
              { value: "Senior Living", label: "Senior Living" },
              { value: "Special Purpose", label: "Special Purpose" },
              { value: "Note/Loan", label: "Note/Loan" },
              { value: "Business for Sale", label: "Business for Sale" },
            ]}
            error={formErrors.property_type}
            width="w-full md:w-1/3"
          />

          <DynamicDropdown
            label="Property Sub-Type"
            name="userData.buyer_id.property_sub_type"
            value={userData?.buyer_id?.property_sub_type}
            onChange={handleInputChange}
            options={[
              ...(userData?.buyer_id?.property_type
                ? property_sub_type_options[
                    userData?.buyer_id?.property_type
                  ].map((subType) => ({ value: subType, label: subType }))
                : []),
            ]}
            error={formErrors.property_sub_type}
            width="w-full md:w-1/3"
            disabled={!userData?.buyer_id?.property_type || !isEditable}
          />

<DynamicInput
  label="Max Price Range"
  type="text"
  name="userData.buyer_id.range"
  value={
    userData?.buyer_id?.range || userData?.buyer_id?.range === 0 
      ?
      new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
}).format(userData.buyer_id.range)

      : ""
  }
  disabled={!isEditable}
  onChange={handleInputChange}
  error={formErrors?.range}
  width="w-full md:w-1/3"
  placeholder="Enter Max Price Range"
/>

        </div>

        {/* Preferred State,Preferred City and Preferred Neighborhood */}
        <div className="flex flex-row w-full gap-5">
          <DynamicDropdown
            label="Preferred State"
            name="userData.buyer_id.preferred_state"
            value={userData?.buyer_id?.preferred_state || ""}
            onChange={handleStateSelection}
            options={
              isLoadingStates
                ? [{ value: "", label: "Loading..." }]
                : states.map((state) => ({
                    value: state,
                    label: state,
                  }))
            }
            error={formErrors.preferred_state}
            width="w-full md:w-1/3"
            disabled={isLoadingStates || !isEditable}
          />

          <DynamicDropdown
            label="Preferred City"
            name="userData.buyer_id.preferred_city"
            value={userData?.buyer_id?.preferred_city || ""}
            onChange={handleCitySelection}
            options={
              isLoadingCities
                ? [{ value: "", label: "Loading..." }]
                : cities.map((city) => ({
                    value: city,
                    label: city,
                  }))
            }
            error={formErrors.preferred_city}
            width="w-full md:w-1/3"
        // disabled={isLoadingCities || !userData?.buyer_id?.preferred_state || !isEditable || userData?._id}
        disabled={!isEditable || isLoadingCities || !userData?.buyer_id?.preferred_state}


          />

          <DynamicDropdown
            label="Preferred Neighborhood"
            name="userData.buyer_id.preferred_neighbourhood"
            value={userData?.buyer_id?.preferred_neighbourhood}
            onChange={handleInputChange}
            options={
                isLoadingNeighborhoods
                  ? [{ value: "", label: "Loading..." }]
                  : neighborhoods.map((hood) => ({ value: hood, label: hood }))
              }
            error={formErrors?.buyer_id?.preferred_neighbourhood}
            // disabled={!userData?.buyer_id?.preferred_city}
            disabled={!isEditable || isLoadingNeighborhoods || !userData?.buyer_id?.preferred_city}

            width="w-full md:w-1/3"
          />
        </div>

        {/* Buying Timeline and How did you find about FSBi */}
        <div className="flex flex-row w-full gap-5">
          <DynamicDropdown
            label="Buying Timeline"
            name="userData.buyer_id.buying_timeline"
            value={userData?.buyer_id?.buying_timeline}
            disabled={!isEditable}
            onChange={handleInputChange}
            options={[
              { label: "1-3 Months", value: "1-3 months" },
              { label: "3-6 Months", value: "3-6 months" },
              { label: "6-12 Months", value: "6-12 months" },
              { label: "More than a year", value: "more than a year" },
            ]}
            error={formErrors.buying_timeline}
            width="w-full md:w-1/2"
          />

          <DynamicDropdown
            label="How did you find about FSBi"
            name="userData.how_did_you_find_fsbi"
            value={userData?.how_did_you_find_fsbi}
            onChange={handleInputChange}
            disabled={!isEditable}
            options={[
  { value: "social_media", label: "Social Media" },
  { value: "search_engine", label: "Google/Search" },
  { value: "referral", label: "Friend or Family" },
  { value: "online_ads", label: "Online Ads" },
  { value: "event", label: "Event or Webinar" },
  { value: "agent", label: "Agent or Broker" },
  { value: "email", label: "Email" },
  { value: "other", label: "Other" },
]}

            error={formErrors.how_did_you_find_fsbi}
            width="w-full md:w-1/2"
          />
        </div>

        {/* Secondary Email Address, Secondary Phone Number and WhatsApp Number */}
        <div className="flex flex-row w-full gap-5">
          <DynamicInput
            label="Secondary Email Address"
            type="email"
           name="userData.secondary_email"
            disabled={!isEditable}
            value={userData?.secondary_email}
            onChange={handleInputChange}
            error={formErrors.secondary_email}
            width="w-full md:w-1/3"
            placeholder="Enter Secondary Email Address"
          />

          <DynamicInput
            label="Secondary Phone Number"
            type="text"
            name="userData.secondary_phone_number"
            disabled={!isEditable}
            value={formatPhoneNumberToText(userData?.secondary_phone_number)}
            onChange={handleInputChange}
            error={formErrors.secondary_phone_number}
            width="w-full md:w-1/3"
            placeholder="Enter Secondary Phone Number"
          />

          <DynamicInput
            label="WhatsApp Number"
            type="text"
            name="userData.whatsapp_number"
            value={formatPhoneNumberToText(userData?.whatsapp_number)}
            disabled={!isEditable}
            onChange={handleInputChange}
            error={formErrors.whatsapp_number}
            width="w-full md:w-1/3"
            placeholder="Enter WhatsApp Number"
          />
        </div>

        {/* Landline Number and Fax Number */}
        <div className="flex flex-row w-full gap-5">
          <DynamicInput
            label="Landline Number"
            type="number"
            name="userData.landline_number"
            disabled={!isEditable}
            value={userData?.landline_number}
            onChange={handleInputChange}
            error={formErrors.landline_number}
            width="w-full md:w-1/2"
            placeholder="Enter Landline Number"
          />

          <DynamicInput
            label="Fax Number"
            type="number"
            name="userData.fax_number"
            disabled={!isEditable}
            value={userData?.fax_number}
            onChange={handleInputChange}
            error={formErrors.fax_number}
            width="w-full md:w-1/2"
            placeholder="Enter Fax Number"
          />
        </div>

        {/* Source of Funds section */}
        <div className="flex flex-col gap-2.5">
          <label className={`${styles.labelText} text-gray`}>
            Source Of Funds
          </label>
          <div className="flex flex-row justify-between w-full md:w-2/4">
            <CustomCheckbox
              id="userData.buyer_id.source_of_fund.exchange_1031"
              label="1031 Exchange"
              name="userData.buyer_id.source_of_fund.exchange_1031"
              checked={userData?.buyer_id?.source_of_fund?.exchange_1031}
              onChange={handleInputChange}
              error={userData.exchange_1031}
               disabled={!isEditable}
            />
            <CustomCheckbox
              id="userData.buyer_id.source_of_fund.all_cash"
              label="All Cash"
              name="userData.buyer_id.source_of_fund.all_cash"
              checked={userData?.buyer_id?.source_of_fund?.all_cash}
              onChange={handleInputChange}
              error={userData.allCashError}
               disabled={!isEditable}
            />
            <CustomCheckbox
              id="userData.buyer_id.source_of_fund.financing"
              label="Financing"
              name="userData.buyer_id.source_of_fund.financing"
              checked={userData?.buyer_id?.source_of_fund?.financing}
              onChange={handleInputChange}
               disabled={!isEditable}
              error={userData.financingError}
            />
            <CustomCheckbox
              id="userData.buyer_id.source_of_fund.other"
              label="None of the options"
              name="userData.buyer_id.source_of_fund.other"
              checked={userData?.buyer_id?.source_of_fund?.other}
              onChange={handleInputChange}
              error={userData.otherError}
               disabled={!isEditable}
            />
          </div>
        </div>

        {userData?.buyer_id?.source_of_fund?.other ? (
          <div>
            <DynamicInput
              label="Description for Other Source of Funds"
              type="textarea"
              name="userData.buyer_id.source_of_fund.description"
              value={userData?.buyer_id?.source_of_fund?.description}
              onChange={handleInputChange}
              error={formErrors.sourceOfFundDescription}
              width="w-full"
              placeholder="Provide a description for other source of funds"
               disabled={!isEditable}
            />
          </div>
        ) : null}

        {/* Decision Questions */}
        <div className="flex flex-row gap-5">
          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              In escrow for sale?
            </label>
            <CustomRadioButton
              name="userData.buyer_id.in_escrow"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={userData?.buyer_id?.in_escrow}
              onChange={handleInputChange}
              error={userData.inEscrowError}
               disabled={!isEditable}
            />
          </div>

          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Currently selling a property?
            </label>
            <CustomRadioButton
              name=" userData.buyer_id.currently_selling_a_property"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={userData?.buyer_id?.currently_selling_a_property}
              onChange={handleInputChange}
               disabled={!isEditable}
            />
          </div>

          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Do you have a broker?
            </label>
            <CustomRadioButton
              name="userData.buyer_id.do_you_have_a_broker"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={userData?.buyer_id?.do_you_have_a_broker}
              onChange={handleInputChange}
               disabled={!isEditable}
            />
          </div>
          {formErrors.hasBroker && (
            <span className={`${styles.inputText} text-red-500`}>
              {formErrors.hasBroker}
            </span>
          )}
        </div>

        <div className="flex flex-row gap-5">
          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Do you have a prequalification letter?
            </label>
            <CustomRadioButton
              name="userData.buyer_id.do_you_have_a_prequalification_letter"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={
                userData?.buyer_id?.do_you_have_a_prequalification_letter
              }
              onChange={handleInputChange}
               disabled={!isEditable}
            />
          </div>

          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Ready to start your property search?
            </label>
            <CustomRadioButton
              name="userData.buyer_id.ready_to_start_your_property_search"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={
                userData?.buyer_id?.ready_to_start_your_property_search
                // ? "Yes"
                // : "No"
              }
              onChange={handleInputChange}
               disabled={!isEditable}
            />
          </div>

          <div className="flex flex-col w-1/3 gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Do you have a loan officer?
            </label>
            <CustomRadioButton
              name="userData.buyer_id.do_you_have_a_loan_officer"
              options={[
                { value: true, label: "Yes" },
                { value: false, label: "No" },
              ]}
              selectedValue={userData?.buyer_id?.do_you_have_a_loan_officer}
              onChange={handleInputChange}
               disabled={!isEditable}
            />
          </div>
        </div>

        <DynamicInput
          label="Notes"
          type="textarea"
          name="userData.note"
          value={userData?.note || ""}
          onChange={handleInputChange}
          disabled={!isEditable}
          error={formErrors.note}
          width="w-full"
          placeholder="Please write some detailed notes"
        />
      </div>
    </div>
  );
};

export default DetailedInformationForm;
