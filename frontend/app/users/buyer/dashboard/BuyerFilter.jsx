import { useState, useEffect } from "react";
import {
  DynamicDropdown,
  CustomCheckbox,
  DynamicNumberInput,
  RangeSelector,
} from "@/app/components/DynamicComponents";
import styles from "@/app/styles/styles";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const BuyerFilter = ({
  formData,
  onChange,
  onRangeChange,
  onCheckboxChange,
  setFormData,
}) => {
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState({
    states: false,
    cities: false,
    submit: false,
  });
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStates = async () => {
      setLoading((prev) => ({ ...prev, states: true }));
      setError(""); // Reset error state
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          "states=true"
        );
        if (response?.status && response.data) {
          setStates(response.data);
        } else {
          throw new Error("No states data received.");
        }
      } catch (err) {
        setError(err.message || "Failed to fetch states.");
        setStates([]);
      } finally {
        setLoading((prev) => ({ ...prev, states: false }));
      }
    };

    fetchStates();
  }, []);

  useEffect(() => {
    const fetchCities = async () => {
      if (!formData.selectedState) return;
      setLoading((prev) => ({ ...prev, cities: true }));
      setError("");
      try {
        const response = await services.get(
          "user/get-state-or-cities?",
          `states=${formData.selectedState}&cities=true`
        );
        if (response?.status && response.data) {
          setCities(response.data);
        } else {
          throw new Error("No cities data received.");
        }
      } catch (err) {
        setError(err.message || "Failed to fetch cities.");
        setCities([]);
      } finally {
        setLoading((prev) => ({ ...prev, cities: false }));
      }
    };

    fetchCities();
  }, [formData.selectedState]);

  const handleUnitChange = (field, amount) => {
    onChange({
      target: { name: field, value: Math.max(0, formData[field] + amount) },
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Keep only the selected values and reset the rest
    const updatedFormData = { ...formData };
    Object.keys(updatedFormData).forEach((key) => {
      if (updatedFormData[key] === 0 || updatedFormData[key] === "") {
        updatedFormData[key] = null; // Set unselected values to null
      }
    });

    setFormData(updatedFormData);
    // Add any additional logic for submitting data here
  };

  return (
    <div className="flex flex-col bg-white p-5 rounded-lg shadow-md gap-5">
      <h6 className={`${styles.heading6}`}>Filter</h6>

      <DynamicDropdown
        label="Property Type"
        name="propertyType"
        options={[
          { value: "Residential", label: "Residential" },
          { value: "Commercial", label: "Commercial" },
          { value: "Land", label: "Land" },
        ]}
        width="w-full"
        onChange={onChange}
        value={formData.propertyType}
      />

      {formData.propertyType === "Residential" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-row gap-2.5">
            <DynamicNumberInput
              label="No of Beds"
              name="beds"
              value={formData.beds}
              onChange={onChange}
              onIncrement={() => handleUnitChange("beds", 1)}
              onDecrement={() => handleUnitChange("beds", -1)}
              width="w-full md:w-1/2"
            />
            <DynamicNumberInput
              label="No of Baths"
              name="baths"
              value={formData.baths}
              onChange={onChange}
              onIncrement={() => handleUnitChange("baths", 1)}
              onDecrement={() => handleUnitChange("baths", -1)}
              width="w-full md:w-1/2"
            />
          </div>
          <div className="flex flex-row gap-2.5">
            <DynamicNumberInput
              label="No of Units"
              name="units"
              value={formData.units}
              onChange={onChange}
              onIncrement={() => handleUnitChange("units", 1)}
              onDecrement={() => handleUnitChange("units", -1)}
              width="w-full md:w-1/2"
            />
            <DynamicNumberInput
              label="Lot Size"
              name="lotSize"
              value={formData.lotSize}
              onChange={onChange}
              onIncrement={() => handleUnitChange("lotSize", 1)}
              onDecrement={() => handleUnitChange("lotSize", -1)}
              width="w-full md:w-1/2"
            />
          </div>
        </div>
      )}

      {formData.propertyType === "Commercial" && (
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-row gap-2.5">
            <DynamicNumberInput
              label="No of Units"
              name="units"
              value={formData.units}
              onChange={onChange}
              onIncrement={() => handleUnitChange("units", 1)}
              onDecrement={() => handleUnitChange("units", -1)}
              width="w-full md:w-1/2"
            />
            <DynamicNumberInput
              label="Lot Size"
              name="lotSize"
              value={formData.lotSize}
              onChange={onChange}
              onIncrement={() => handleUnitChange("lotSize", 1)}
              onDecrement={() => handleUnitChange("lotSize", -1)}
              width="w-full md:w-1/2"
            />
          </div>
        </div>
      )}

      {formData.propertyType === "Land" && (
        <DynamicNumberInput
          label="No of Units"
          name="units"
          value={formData.units}
          onChange={onChange}
          onIncrement={() => handleUnitChange("units", 1)}
          onDecrement={() => handleUnitChange("units", -1)}
          width="w-full"
        />
      )}

      <RangeSelector
        id="squareFootage"
        name="squareFootage"
        label="Square Footage"
        checked={
          formData.squareFootage.start !== 0 || formData.squareFootage.end !== 0
        }
        min={0}
        max={1000}
        initialMinValue={formData.squareFootage.start}
        initialMaxValue={formData.squareFootage.end}
        step={10}
        rangeMin={100}
        onCheckboxChange={onCheckboxChange}
        onChange={(value) => onRangeChange("squareFootage", value)}
      />

      <RangeSelector
        id="price"
        name="price"
        label="Price"
        checked={formData.price.start !== 0 || formData.price.end !== 0}
        min={50000}
        max={5000000}
        initialMinValue={formData.price.start}
        initialMaxValue={formData.price.end}
        step={50000}
        rangeMin={100000}
        onCheckboxChange={onCheckboxChange}
        onChange={(value) => onRangeChange("price", value)}
      />

      <h6 className={`${styles.heading6}`}>Location Filter</h6>

      <DynamicDropdown
        label="State"
        name="selectedState"
        value={formData.selectedState}
        onChange={onChange}
        disabled={loading.states}
        options={
          states.length > 0 ? states : [{ label: "No States", value: "" }]
        }
        placeholder="Select State"
      />

      <DynamicDropdown
        label="City"
        name="selectedCity"
        value={formData.selectedCity}
        onChange={onChange}
        disabled={loading.cities || !formData.selectedState}
        options={
          cities.length > 0 ? cities : [{ label: "No Cities", value: "" }]
        }
        placeholder="Select City"
      />

      <DynamicDropdown
        label="Neighborhood"
        name="selectedNeighborhood"
        value={formData.selectedNeighborhood}
        onChange={onChange}
        options={
          formData.neighborhoods.length
            ? formData.neighborhoods
            : [{ label: "Nothing Available", value: "" }]
        }
        placeholder="Select Neighborhood"
        width="w-full"
        disabled={!formData.selectedState}
      />

      <h6 className={`${styles.heading6}`}>Listing Details</h6>

      <DynamicDropdown
        label="Tour Availability"
        name="tourAvailability"
        options={[
          { value: "", label: "Select Availability" },
          { value: "open_24/7", label: "24/7 Open" },
          { value: "by_appointment_only", label: "By Appointment Only" },
          { value: "not_available", label: "Not Available" },
        ]}
        width="w-full"
        onChange={onChange}
        value={formData.tourAvailability}
      />

      <CustomCheckbox
        label="Seller offering concessions"
        name="concessions"
        className="mt-4"
        checked={formData.concessions}
        onChange={onChange}
      />

      <button
        className={`${styles.buttonLg} disabled:opacity-50`}
        onClick={handleSubmit}
        disabled={loading.submit}
      >
        {loading.submit ? "Submitting..." : "Submit"}
      </button>
    </div>
  );
};

export default BuyerFilter;
