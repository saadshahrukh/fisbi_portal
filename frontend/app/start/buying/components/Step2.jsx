import React, { useState, useEffect } from "react";
import { FaUpload } from "react-icons/fa";
import {
  DynamicInput,
  CustomCheckbox,
  CustomRadioButton,
  DynamicDropdown,
} from "@/app/components/DynamicComponents";
import { BsCurrencyDollar } from "react-icons/bs";
import { DialogBox } from "@/app/shared/components/Popups";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";
const services = new Service();

const Step2 = ({
  setFormErrors,
  formData,
  formErrors,
  handleInputChange,
  handleFileChange,
  fileName,
  setFormData,
}) => {
  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);

  useEffect(() => {
    const fetchStates = async () => {
      setIsLoadingStates(true);
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          "states=true"
        );
        if (response.status) {
          setFormData((prevData) => ({
            ...prevData,
            states: response.data,
          }));
        } else {
          throw new Error("Failed to fetch states");
        }
      } catch (err) {
        console.error("Error fetching states:", err);
        setFormErrors((prevErrors) => ({
          ...prevErrors,
          state: "Failed to fetch states. Please try again.",
        }));
      } finally {
        setIsLoadingStates(false);
      }
    };

    fetchStates();
  }, []);

  // Handle State Selection
  const handleStateSelection = async (event) => {
    const selectedState = event.target.value;

    setFormData((prevData) => ({
      ...prevData,
      preferredState: selectedState,
      preferredCity: "",
    }));

    if (!selectedState) {
      setFormData((prevData) => ({
        ...prevData,
        cities: [],
      }));
      return;
    }

    setIsLoadingCities(true);
    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        `states=${selectedState}&cities=true`
      );
      if (response.status) {
        setFormData((prevData) => ({
          ...prevData,
          cities: response.data,
        }));
      } else {
        throw new Error("Failed to fetch cities");
      }
    } catch (err) {
      console.error("Error fetching cities:", err);
      setFormErrors((prevErrors) => ({
        ...prevErrors,
        city: "Failed to fetch cities. Please try again.",
      }));
    } finally {
      setIsLoadingCities(false);
    }
  };

  // Handle City Selection
  const handleCitySelection = (event) => {
    setFormData((prevData) => ({
      ...prevData,
      preferredCity: event.target.value,
    }));
  };
  return (
    <div className="flex flex-col gap-5">
      {/* Your Step 2 form fields */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-row w-full gap-5">
          <DynamicInput
            label={"Max Price Range"}
            type="text"
            name="maxPriceRange"
            value={formData.maxPriceRange}
            onChange={handleInputChange}
            error={formErrors.maxPriceRange}
            width="w-full md:w-1/2"
            placeholder="Enter max price range"
            leftIcon={<BsCurrencyDollar />}
          />

          <DynamicDropdown
            label="Buying Timeline"
            name="buyingTimeline"
            value={formData.buyingTimeline}
            onChange={handleInputChange}
            options={[
              { label: "1-3 Months", value: "1-3 months" },
              { label: "3-6 Months", value: "3-6 months" },
              { label: "6-12 Months", value: "6-12 months" },
              { label: "More than a year", value: "more than a year" },
            ]}
            error={formErrors.buyingTimeline}
            width="w-full md:w-1/2"
          />
        </div>

        {/* State Selection */}
        <div className="flex flex-row w-full gap-2.5 form-group">
          <div className="flex flex-col gap-2.5 w-1/2">
            <label htmlFor="state" className={`${styles.labelText} text-gray`}>
              Preferred State
            </label>
            <select
              onChange={handleStateSelection} // Updated function
              id="state"
              name="preferredState"
              value={formData.preferredState}
              disabled={isLoadingStates} // Disabled when states are loading
              className={`w-full p-3 rounded-md ${
                styles.inputText
              } border-gray focus:outline-none ${
                formErrors.state ? "border-red-500" : "border-gray-500"
              }`}
            >
              <option value="" className={`${styles.labelText} text-gray`}>
                Select State
              </option>
              {isLoadingStates ? (
                <option value="">Loading...</option>
              ) : (
                formData.states.map((state, index) => (
                  <option
                    key={index}
                    value={state}
                    className={`${styles.inputText} text-gray`}
                  >
                    {state}
                  </option>
                ))
              )}
            </select>
            {formErrors.state && (
              <span className={`text-red-500 ${styles.inputText}`}>
                {formErrors.state}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-2.5 w-1/2">
            <label htmlFor="city" className={`${styles.labelText} text-gray`}>
              Preferred City
            </label>
            <select
              id="city"
              name="preferredCity"
              value={formData.preferredCity}
              onChange={handleCitySelection} // Updated function
              disabled={isLoadingCities || !formData.preferredState} // Disabled if no state selected or cities are loading
              className={`w-full p-3 rounded-md ${
                styles.inputText
              } border-gray focus:outline-none ${
                formErrors.city ? "border-red-500" : "border-gray-500"
              }`}
            >
              <option value="">Select City</option>
              {isLoadingCities ? (
                <option value="">Loading...</option>
              ) : (
                formData.cities.map((city, index) => (
                  <option
                    key={index}
                    value={city}
                    className={`${styles.inputText} text-gray`}
                  >
                    {city}
                  </option>
                ))
              )}
            </select>
            {formErrors.city && (
              <span className={`text-red-500 ${styles.inputText}`}>
                {formErrors.city}
              </span>
            )}
          </div>
         
        </div>
        <div className=" block gap-2.5 w-full"> 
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
              // Add more neighborhoods as needed
            ]}
            error={formErrors.preferredNeighborhood}
            width="w-full md:w-1/3"
            placeholder="Preferred neighborhood"
            disabled={!formData.preferredCity}
            required={true}
          />
          </div>

        <div className="flex flex-col gap-2.5">
          <h6 className={`${styles.heading6} text-gray`}>Source Of Funds</h6>
          <div className="flex flex-row justify-between">
            <CustomCheckbox
              id="exchange1031"
              label="1031 Exchange"
              name="exchange1031"
              checked={formData.exchange1031}
              onChange={handleInputChange}
              error={formData.exchange1031Error}
            />
            <CustomCheckbox
              id="allCash"
              label="All-Cash"
              name="allCash"
              checked={formData.allCash}
              onChange={handleInputChange}
              error={formData.allCashError}
            />
            <CustomCheckbox
              id="financing"
              label="Financing"
              name="financing"
              checked={formData.financing}
              onChange={handleInputChange}
              error={formData.financingError}
            />
            <CustomCheckbox
              id="other"
              label="None of the Options"
              name="other"
              checked={formData.other}
              onChange={handleInputChange}
              error={formData.otherError}
            />
          </div>
          {formErrors.sourcesOfFunds && (
            <p className="text-red-500">{formErrors.sourcesOfFunds}</p>
          )}
        </div>
        {formData.other === true && (
          <div>
            <DynamicInput
              label="Other source of funds"
              type="textarea"
              name="sourceOfFundDescription"
              value={formData.sourceOfFundDescription || ""}
              onChange={handleInputChange}
              error={formErrors.sourceOfFundDescription}
              width="w-full"
              placeholder="Please mention your other source of funds"
            />
          </div>
        )}

        {/* Decision Questions */}
        <div className="flex flex-row gap-2.5">
          <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                In escrow for sale?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if the property is currently in escrow for sale."
              />
            </div>
            <CustomRadioButton
              name="inEscrow"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.inEscrow}
              onChange={handleInputChange}
              error={formData.inEscrowError}
            />
          </div>

          <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                Currently selling a property?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if the property is actively being sold or under contract."
              />
            </div>
            <CustomRadioButton
              name="sellingProperty"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.sellingProperty}
              onChange={handleInputChange}
            />
          </div>

         
          {formErrors.hasBroker && (
            <span className={`${styles.inputText} text-red-500`}>
              {formErrors.hasBroker}
            </span>
          )}
        </div>

        <div className="flex flex-row gap-2.5">
        <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                Do you have a prequalification letter?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if you have received a prequalification letter from a lender."
              />
            </div>
            <CustomRadioButton
              name="prequalificationLetter"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.prequalificationLetter}
              onChange={handleInputChange}
            />
          </div>
          <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                Do you have a broker?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if you are represented by a real estate broker."
              />
            </div>
            <CustomRadioButton
              name="hasBroker"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.hasBroker}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="flex flex-row gap-2.5">
          

          <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                Ready to start your property search?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if you are ready to begin searching for properties."
              />
            </div>
            <CustomRadioButton
              name="readyToSearch"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.readyToSearch}
              onChange={handleInputChange}
            />
          </div>

          <div className="flex flex-col w-1/2 gap-2.5">
            <div className="flex flex-row gap-2.5 items-center justify-between">
              <label className={`${styles.labelText} text-gray`}>
                {" "}
                Do you have a loan officer?{" "}
              </label>
              <DialogBox
                iconSize={12}
                content="Indicates if you have secured a loan officer for financing."
              />
            </div>
            <CustomRadioButton
              name="loanOfficer"
              options={[
                { value: "Yes", label: "Yes" },
                { value: "No", label: "No" },
              ]}
              selectedValue={formData.loanOfficer}
              onChange={handleInputChange}
            />
          </div>
        </div>

        {formData.prequalificationLetter === "Yes" && (
          <div className="flex flex-col gap-2.5">
            <label className={`${styles.labelText} text-gray`}>
              Upload Prequalification Letter
            </label>
            <div className="flex items-center gap-2">
              <label
                className={`bg-dark-slate-blue-500 text-white ${styles.inputText} px-4 py-2 rounded-md cursor-pointer flex items-center gap-2`}
              >
                <FaUpload />
                Choose File
                <input
                  type="file"
                  name="prequalificationLetterFile"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {fileName && (
                <span className={`${styles.inputText} text-gray`}>
                  {fileName}
                </span>
              )}
            </div>
            {formErrors.prequalificationLetterFile && (
              <span className={`${styles.inputText} text-red-500`}>
                {formErrors.prequalificationLetterFile}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Step2;
