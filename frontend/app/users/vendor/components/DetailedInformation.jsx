import React, { useState, useEffect } from "react";
import Services from "@/app/lib/services/api.services";
import { DynamicInput } from "@/app/components/DynamicComponents";
const service = new Services();
const DetailedInformationForm = ({
  isEditable,
  userData: initialUserData,
  // handleInputChange,
onChange,
  setStates,
  setCities,
  formErrors,
}) => {
  // const [isLoadingStates, setIsLoadingStates] = useState(false);
  // const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [error, setError] = useState(null);
  const [userData, setUserData] = useState(initialUserData || {});

  // useEffect(() => {
    // service
    //   .get("concierge/get-user/", "6682e3663219ae9f41a0adf7")
    //   .then((result) => {
    //     console.log(result);
    //     // if(){

    //     // }
    //   })
    //   .catch((err) => {
    //     console.log(err);
    //   });
  //   const fetchStates = async () => {
  //     setIsLoadingStates(true);
  //     setError(null);

  //     try {
  //       const response = await services.get(
  //         "user/get-state-or-cities?",
  //         "states=true"
  //       );
  //       if (!response.status) {
  //         throw new Error("Failed to fetch states");
  //       }
  //       console.log(response.data);
  //       setStates(response.data);
  //       setuserData((prevData) => ({ ...prevData, states: response.data }));
  //     } catch (err) {
  //       console.error("Error fetching states:", err);
  //       setError("Failed to fetch states. Please try again.");
  //     } finally {
  //       setIsLoadingStates(false);
  //     }
  //   };

  //   fetchStates();
  // }, []);

  // const handleCitySelection = async (event) => {
  //   const selectedState = event.target.value;
  //   console.log(selectedState);
  //   if (!selectedState) {
  //     setCities([]);
  //     return;
  //   }

  //   setuserData((prevData) => ({ ...prevData, preferredState: selectedState }));
  //   setIsLoadingCities(true);
  //   setError(null);

  //   try {
  //     const response = await services.get(
  //       "user/get-state-or-cities?",
  //       `states=${selectedState}&cities=true`
  //     );
  //     if (!response.status) {
  //       throw new Error("Failed to fetch cities");
  //     }
  //     console.log(response.data);
  //     setCities(response.data);
  //     setuserData((prevData) => ({ ...prevData, cities: response.data }));
  //   } catch (err) {
  //     console.error("Error fetching cities:", err);
  //     setError("Failed to fetch cities. Please try again.");
  //   } finally {
  //     setIsLoadingCities(false);
  //   }
  // };

   useEffect(() => {
      setUserData(initialUserData);
    }, [initialUserData]);
  

  const handleInputChange = (e) => {
    const { name, value } = e.target || {};
  
    let updatedData = { ...userData };
  
    if (name === "phone_number") {
      const formattedValue = formatPhoneNumberToNumber(value);
      updatedData[name] = formattedValue;
    } else if (name === "url") {
      updatedData["url"] = value;
    } else {
      updatedData[name] = value;
    }
  
    setUserData(updatedData);
    onChange(updatedData);
  };
  


  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-col gap-5">
        <div className="flex flex-row w-full gap-5">
          <DynamicInput
            label="Secondary Email Address"
            type="email"
            name="secondary_email"
            value={userData?.secondary_email}
            onChange={handleInputChange}
            disabled={!isEditable}
            error={formErrors?.secondary_email}
            width="w-full md:w-1/3"
            placeholder="Enter Secondary Email Address"
          />

          <DynamicInput
            label="Secondary Phone Number"
            type="number"
            name="secondary_phone_number"
            disabled={!isEditable}
            value={userData?.secondary_phone_number}
            onChange={handleInputChange}
            
            error={formErrors?.secondary_phone_number}
            width="w-full md:w-1/3"
            placeholder="Enter Secondary Phone Number"
          />

          <DynamicInput
            label="WhatsApp Number"
            type="number"
            name="whatsapp_number"
            value={userData?.whatsapp_number}
            disabled={!isEditable}
            onChange={handleInputChange}
            error={formErrors?.whatsapp_number}
            width="w-full md:w-1/3"
            placeholder="Enter WhatsApp Number"
          />
        </div>

        <div className="flex flex-row w-full gap-5">
          <DynamicInput
            label="Landline Number"
            type="tel"
            name="landline_number"
            value={userData?.landline_number}
            disabled={!isEditable}
            onChange={handleInputChange}
            error={formErrors?.landline_number}
            width="w-full md:w-1/2"
            placeholder="Enter Landline Number"
          />

          <DynamicInput
            label="Fax Number"
            type="tel"
            name="fax_number"
            value={userData?.fax_number}
            disabled={!isEditable}
            onChange={handleInputChange}
            error={formErrors?.fax_number}
            width="w-full md:w-1/2"
            placeholder="Enter Fax Number"
          />
        </div>

        <DynamicInput
          label="Notes"
          type="textarea"
          name="notes"
          value={userData?.notes || ""}
          disabled={!isEditable}
          onChange={handleInputChange}
          error={formErrors.notes}
          width="w-full"
          placeholder="Please write some detailed notes"
        />
      </div>
    </div>
  );
};

export default DetailedInformationForm;
