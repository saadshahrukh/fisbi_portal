import { useState, useEffect } from "react";
import styles from "../../../styles/styles";
import { MdOutlineSearch } from "react-icons/md";
import {
  DynamicInput,
  DynamicDropdown,
  YearDropdown,
  CustomCheckbox,
} from "@/app/components/DynamicComponents";
import Service from "@/app/lib/services/api.services";
const services = new Service();

const PropertyInformationForm = ({
  isEditing,
  formData,
  onChange,
  formErrors,
  setStates,
  setCities,
}) => {
  const property_sub_type_options = {
    Retail: [
      "Bank",
      "Convenience Store",
      "Day Care/Nursery",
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
      "Student Housing",
      "Single Family Rental Portfolio",
      "RV Park",
      "Apartment Building",
    ],
    Office: [
      "Traditional Office",
      "Executive Office",
      "Medical Office",
      "Creative Office",
    ],
    Industrial: [
      "Distribution",
      "Flex",
      "Warehouse",
      "R&D",
      "Manufacturing",
      "Refrigerated/Cold Storage",
    ],
    Hospitality: ["Hotel", "Motel", "Casino"],
    "Mixed Use": [],
    Land: [
      "Agricultural",
      "Residential",
      "Commercial",
      "Industrial",
      "Islands",
      "Farm",
      "Ranch",
      "Timber",
      "Hunting/Recreational",
    ],
    "Self Storage": [],
    "Mobile Home Park": [],
    "Senior Living": [],
    "Special Purpose": [
      "Telecom/Data Center",
      "Sports/Entertainment",
      "Marina",
      "Golf Course",
      "School",
      "Religious/Church",
      "Garage/Parking",
      "Car Wash",
      "Airport",
    ],
    "Note/Loan": [],
    "Business for Sale": ["Business Only", "Business and Building"],
  };
  

  formData.assigned_concierge = localStorage.getItem("username");

  const [isLoadingStates, setIsLoadingStates] = useState(false);
  const [isLoadingCities, setIsLoadingCities] = useState(false);
  const [error, setError] = useState(null);

  const fetchStates = async () => {
    setIsLoadingStates(true);
    setError(null);

    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        "states=true"
      );
      if (!response.status) throw new Error("Failed to fetch states");

      setStates(response.data);
      formData.states = response.data;
    } catch (err) {
      console.error("Error fetching states:", err);
      setError("Failed to fetch states. Please try again.");
    } finally {
      setIsLoadingStates(false);
    }
  };
  useEffect(() => {
    fetchStates();
  }, [setStates, formData]);

  const fetchCities = async () => {
    if (!formData.state) {
      setCities([]);
      return;
    }

    setIsLoadingCities(true);
    setError(null);

    try {
      const response = await services.get(
        "user/get-state-or-cities?",
        `states=${formData.state}&cities=true`
      );
      if (!response.status) throw new Error("Failed to fetch cities");

      setCities(response.data);
      formData.cities = response.data;
    } catch (err) {
      console.error("Error fetching cities:", err);
      setError("Failed to fetch cities. Please try again.");
    } finally {
      setIsLoadingCities(false);
    }
  };
  useEffect(() => {
    fetchCities();
  }, [formData.state, setCities]);
  useEffect(() => {
    if (formData.city) {
      console.log("formData.city", formData.city);
      fetchCities();
    }
  }, [formData.city]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    // 1) If the field is property_name, allow only letters & spaces
    if (name === "property_name") {
      // Replace anything that's not A–Z or a space
      const sanitized = value.replace(/[^A-Za-z\s]/g, "");
      return onChange({ ...formData, [name]: sanitized });
    }

    console.log(name, value);

    // Create a copy of the current formData
    let updatedFormData = { ...formData };

    // Handle essential utilities toggle
    if (["electricity", "gas", "water", "garbage_disposal"].includes(name)) {
      updatedFormData.essential_utilities = {
        ...formData.essential_utilities,
        [name]: !formData.essential_utilities[name],
      };
    } else if (
      updatedFormData.specifications &&
      name in updatedFormData.specifications
    ) {
      // Update specifications
      updatedFormData.specifications = {
        ...updatedFormData.specifications,
        [name]: value,
      };
    } else {
      // Handle currency inputs
      
      if (
        name === "price" ||
        name === "number_of_units" ||
        name === "total_rentable_square_footage"
      ) {
        const parsedValue = parseFloat(value.replace(/[^0-9.]/g, "") || "0");
        updatedFormData[name] = parsedValue;
      } else {
        updatedFormData[name] = value;
      }

      // Function to calculate and format price
      const calculatePrice = (numerator, denominator, field) => {
        const result =
          denominator !== 0 ? (numerator / denominator).toFixed(2) : "";
        updatedFormData[field] =
          result !== ""
            ? parseFloat(result).toLocaleString("en-US", {
                style: "currency",
                currency: "USD",
              })
            : "";
      };

      // Calculate and format price_per_unit
      if (name === "price" || name === "number_of_units") {
        calculatePrice(
          parseFloat(updatedFormData.price || "0"),
          parseFloat(updatedFormData.number_of_units || "0"),
          "price_per_unit"
        );
      }

      // Calculate and format price_per_square_foot
      if (name === "price" || name === "total_rentable_square_footage") {
        calculatePrice(
          parseFloat(updatedFormData.price || "0"),
          parseFloat(updatedFormData.total_rentable_square_footage || "0"),
          "price_per_square_foot"
        );
      }

      // Pass the updated form data to the parent component
      onChange(updatedFormData);
    }

    if (name == "tour_availability" && value == "not_available") {
      updatedFormData.reason_for_tour_unavailability = "";
    }
    // Function to calculate and format price
    const calculatePrice = (numerator, denominator, field) => {
      const result =
        denominator !== 0 ? (numerator / denominator).toFixed(2) : "";
      updatedFormData[field] =
        result !== ""
          ? parseFloat(result).toLocaleString("en-US", {
              style: "currency",
              currency: "USD",
            })
          : "";
    };



    // Calculate and format price_per_unit
    if (name === "price" || name === "number_of_units") {
      calculatePrice(
        parseFloat(updatedFormData.price || "0"),
        parseFloat(updatedFormData.number_of_units || "0"),
        "price_per_unit"
      );
    }

    // Calculate and format price_per_square_foot
    if (name === "price" || name === "total_rentable_square_footage") {
      calculatePrice(
        parseFloat(updatedFormData.price || "0"),
        parseFloat(updatedFormData.total_rentable_square_footage || "0"),
        "price_per_square_foot"
      );
    }

    // Pass the updated form data to the parent component
    onChange(updatedFormData);
  };

        // 💵 Create currency formatter utility
const currencyFormatter = (value) => {
  if (!value && value !== 0) return "";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};
  return (
    <div className="flex flex-col p-7 gap-5">
      <h5 className={`${styles.heading5} text-gray`}>Basic Information</h5>
      <div className="flex flex-row gap-5">
        {/* Property Name */}
        <DynamicInput
          label="Property Name"
          type="text"
          name="property_name"
          value={formData.property_name}
          onChange={handleInputChange}
          placeholder="Enter Name of Property"
          error={formErrors.property_name}
          disabled={!isEditing} 
          width="w-full md:w-1/3"
          required={true}
        />

        {/* Property Owner */}
        <DynamicInput
          label="Property Owner"
          type="text"
          name="property_owner"
          value={formData.property_owner}
          onChange={handleInputChange}
          placeholder="Enter Property Owner"
          icon={<MdOutlineSearch />}
          error={formErrors.property_owner}
          disabled={formData.property_owner ? true : false}
          width="w-full md:w-1/3"
          required={true}
        />

        {/* Listing Agent */}
        <DynamicInput
          label="Assigned Concierge"
          type="text"
          name="assigned_concierge"
          value={formData.assigned_concierge}
          onChange={handleInputChange}
          placeholder="Enter Assigned Concierge Name"
          disabled={formData.assigned_concierge ? true : false}
          error={formErrors.assigned_concierge}
          icon={<MdOutlineSearch />}
          width="w-full md:w-1/3"
          required={true}
        />
      </div>

      <div className="flex flex-row gap-5">
        <div className="flex flex-row gap-2.5 w-1/3">
          <YearDropdown
            label="Year Built"
            name="year_built"
            disabled={!isEditing} 
            value={formData.year_built}
            onChange={handleInputChange}
            error={formErrors.year_built}
            width="w-full md:w-1/2"
            startYear={1990}
            endYear={new Date().getFullYear()}
          />
          <YearDropdown
            label="Year Renovated"
            name="year_renovated"
            value={formData.year_renovated}
            onChange={handleInputChange}
            error={formErrors.year_renovated}
            width="w-full md:w-1/2"
            startYear={formData.year_built}
            endYear={new Date().getFullYear()}
            disabled={!isEditing} 
          />
        </div>

        <DynamicDropdown
          label="Property Type"
          name="property_type"
          disabled={!isEditing} 
          value={formData.property_type}
          onChange={handleInputChange}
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
          required={true}
        />

        <DynamicDropdown
          label="Property Sub Type"
          name="property_sub_type"
          
          value={formData.property_sub_type}
          onChange={handleInputChange}
          options={[
            { value: "", label: "Select Property Sub Type" },
            ...(property_sub_type_options?.[formData.property_type]?.map?.((subType) => ({
              value: subType.trim(),
              label: subType.trim(),
            })) || []),
          ]}
                   
          error={formErrors.property_sub_type}
          width="w-full md:w-1/3"
         disabled={!isEditing} 
          // required={false}
        />
      </div>

      <div className="flex flex-row gap-5">
        <div className="flex flex-row gap-2.5 w-1/3">
          {/* State Dropdown */}
          <DynamicDropdown
            label="State"
            name="state"
            value={formData.state}
            onChange={handleInputChange}
            disabled={!isEditing} 
            error={formErrors.state}
            options={formData.states}
            placeholder="Select State"
            width="w-full md:w-1/2"
            required={true}
          />

          {/* Zip Code Input */}
          <DynamicInput
            label="Zip Code"
            type="number"
            name="zipCode"
            value={formData.zipCode}
            onChange={handleInputChange}
            error={formErrors.zipCode}
            placeholder="Enter Zip Code"
            width="w-full md:w-1/2"
            disabled={!isEditing} 
            required={true}
          />
        </div>
        <div className="flex flex-row gap-2.5 w-1/3">
          {/* City Dropdown */}
          <DynamicDropdown
            label="City"
            name="city"
            value={formData.city}
            onChange={handleInputChange}
            error={formErrors.city}
            disabled={isLoadingCities || !formData.state || !isEditing}
            options={formData.cities ? formData.cities : null}
            placeholder="Select City"
            width="w-full md:w-1/2"
            required={true}
          />

          {/* Neighborhood Dropdown */}
          <DynamicDropdown
            label="Neighborhood"
            name="neighborhood"
            value={formData.neighborhood}
            onChange={handleInputChange}
            error={formErrors.neighborhood}
            options={[
              { label: "Beacon Hill", value: "Beacon Hill" },
              { label: "Fells Point", value: "Fells Point" },
              { label: "Wicker Park", value: "Wicker Park" },
              { label: "North Beach", value: "North Beach" },
              { label: "Greenwich Village", value: "Greenwich Village" },
              // Add more neighborhoods as needed
            ]}
            placeholder="Select Neighborhood"
            width="w-full md:w-1/2"
            disabled={!isEditing} 
          />
        </div>

        {/* Street Address Input */}
        <DynamicInput
          label="Street Address"
          type="text"
          name="address"
          value={formData.address}
          onChange={handleInputChange}
          error={formErrors.address}
          placeholder="Enter Street Address"
          width="w-full md:w-1/3"
          disabled={!isEditing} 
        />
      </div>

      {/* Description */}
      <DynamicInput
        label="Description"
        type="textarea"
        name="description"
        value={formData.description}
        onChange={handleInputChange}
        error={formErrors.description}
        placeholder="Write something about your property"
        width="w-full"
        required={true}
        disabled={!isEditing} 
      />

      <div className="border-b-2 border-gray-200"></div>

      <h5 className={`${styles.heading5} text-gray`}>Specifications</h5>

      <div className="flex flex-row gap-5">
        {/* Residential */}
        {formData.property_type === "Residential" && (
          <>
            {/* Number of Bedrooms */}
            <DynamicInput
              label="Number of Bedrooms"
              type="number"
              name="bedrooms"
              value={formData.specifications.bedrooms}
              onChange={handleInputChange}
              error={formErrors?.specifications?.bedrooms}
              width={"w-full md:w-1/3"}
              placeholder="Enter Number of Bedrooms"
              required={true}
              disabled={!isEditing} 
            />

            {/* Number of Bathrooms */}
            <DynamicInput
              label="Number of Bathrooms"
              type="number"
              name="bathrooms"
              value={formData.specifications.bathrooms}
              onChange={handleInputChange}
              error={formErrors?.specifications?.bathrooms}
              width={"w-full md:w-1/3"}
              placeholder="Enter Number of Bathrooms"
              required={true}
              disabled={!isEditing} 
            />

            {/* Lot Size */}
            <DynamicInput
              label="Lot Size"
              type="number"
              name="lot_size"
              value={formData.specifications.lot_size}
              onChange={handleInputChange}
              error={formErrors?.specifications?.lot_size}
              width={"w-full md:w-1/3"}
              placeholder="Enter Lot Size"
              required={true}
              disabled={!isEditing} 
            />
          </>
        )}

        {/* Commercial */}
        {formData.property_type === "Commercial" && (
          <>
            {/* Zoning */}
            <DynamicInput
              label="Zoning"
              type="text"
              name="zoning"
              value={formData.specifications.zoning}
              onChange={handleInputChange}
              placeholder="Enter Zoning Details"
              width={"w-full md:w-1/3"}
              required={true}
              disabled={!isEditing} 
            />

            {/* Number of Parking Spaces */}
            <DynamicInput
              label="Number of Parking Spaces"
              type="number"
              name="parking_spaces"
              value={formData.specifications.parking_spaces}
              onChange={handleInputChange}
              placeholder="Enter Number of Parking Spaces"
              width={"w-full md:w-1/3"}
              required={true}
              disabled={!isEditing} 
            />

            {/* Lot Size */}
            <DynamicInput
              label="Lot Size"
              type="number"
              name="lot_size"
              value={formData.specifications.lot_size}
              onChange={handleInputChange}
              width={"w-full md:w-1/3"}
              placeholder="Enter Lot Size"
              required={true}
              disabled={!isEditing} 
            />
          </>
        )}

        {/* Land */}
        {formData.property_type === "Land" && (
          <>
            {/* Access to Roads & Transportation */}
            <DynamicDropdown
              label="Access to Roads & Transportation"
              name="access_to_roads"
              value={formData.specifications.access_to_roads}
              onChange={handleInputChange}
              options={[
                { value: "easy", label: "Easy" },
                { value: "moderate", label: "Moderate" },
                { value: "difficult", label: "Difficult" },
              ]}
              width="w-full md:w-1/2"
              disabled={!isEditing} 
            />

            {/* Ownership Type */}
            <DynamicDropdown
              label="Ownership Type"
              name="ownership_type"
              value={formData.specifications.ownership_type}
              onChange={handleInputChange}
              options={[
                { value: "freehold", label: "Freehold" },
                { value: "leasehold", label: "Leasehold" },
                { value: "joint_ownership", label: "Joint Ownership" },
              ]}
              width="w-full md:w-1/2"
              disabled={!isEditing} 
            />
          </>
        )}
      </div>

      <div className="flex flex-row gap-5">
        {/* Number of Units */}
        <DynamicInput
          label="Number of Units"
          type="number"
          name="number_of_units"
          value={formData.number_of_units}
          onChange={handleInputChange}
          placeholder="Enter Number of Units"
          error={formErrors.number_of_units}
          width="w-full md:w-1/3"
          required={true}
          disabled={!isEditing} 
        />

        {/* Number of Stories */}
        <DynamicInput
          label="Number of Stories"
          type="number"
          name="number_of_stories"
          value={formData.number_of_stories}
          onChange={handleInputChange}
          placeholder="Enter Number of Stories"
          error={formErrors.number_of_stories}
          width="w-full md:w-1/3"
          disabled={!isEditing} 
        />

        {/* Number of Buildings */}
        <DynamicInput
          label="Number of Buildings"
          type="number"
          name="number_of_buildings"
          value={formData.number_of_buildings}
          onChange={handleInputChange}
          placeholder="Enter Number of Buildings"
          error={formErrors.number_of_buildings}
          width="w-full md:w-1/3"
          disabled={!isEditing} 
        />
      </div>

      <div className="flex flex-row gap-5">
        {/* Total Rentable Square Footage */}
        <DynamicInput
          label="Total Rentable Square Footage"
          type="number"
          name="total_rentable_square_footage"
          value={formData.total_rentable_square_footage}
          onChange={handleInputChange}
          placeholder="Enter Total Rentable Square Footage"
          error={formErrors.total_rentable_square_footage}
          width="w-full md:w-1/3"
          disabled={!isEditing} 
          required={true}
        />

        {/* Parcel Number */}
        <DynamicInput
          label="Parcel Number"
          type="text"
          name="parcel_number"
          value={formData.parcel_number}
          onChange={handleInputChange}
          placeholder="Enter Parcel Number"
          error={formErrors.parcel_number}
          width="w-full md:w-1/3"
          required={true}
          disabled={!isEditing} 
        />

        {/* Acreage */}
        <DynamicInput
          label="Acreage"
          type="number"
          name="acreage"
          value={formData.acreage}
          onChange={handleInputChange}
          placeholder="Enter Acreage"
          error={formErrors.acreage}
          width="w-full md:w-1/3"
          required={true}
          disabled={!isEditing} 
        />
      </div>

      <div className="flex flex-row gap-5">
        {/* Tour Availability */}
        <DynamicDropdown
          label="Tour Availability"
          name="tour_availability"
          value={formData.tour_availability}
          onChange={handleInputChange}
          options={[
            { value: "open_24/7", label: "24/7 Open" },
            { value: "by_appointment_only", label: "By Appointment Only" },
            { value: "not_available", label: "Not Available" },
          ]}
          error={formErrors.tour_availability}
          width="w-full md:w-1/3"
          required={true}
          disabled={!isEditing} 
        />

        {formData.tour_availability === "not_available" && (
          <>
            <DynamicInput
              label="Reason for Tour Unavailability"
              type="text"
              name="reason_for_tour_unavailability"
              value={formData.reason_for_tour_unavailability}
              onChange={handleInputChange}
              placeholder="Enter Reason for Tour Unavailability"
              error={formErrors.reason_for_tour_unavailability}
              width="w-full md:w-2/3"
              required={true}
              disabled={!isEditing} 
            />
          </>
        )}
      </div>

      <div className="flex flex-col gap-5">
        <h6 className={`${styles.heading6} text-gray`}>Essential Utilities</h6>
        <div className="flex flex-row justify-between w-full md:w-2/4">
          <CustomCheckbox
            id="water"
            label="Water"
            name="water"
            checked={formData?.essential_utilities?.water}
            onChange={handleInputChange}
            error={formErrors?.essential_utilities?.water}
            disabled={!isEditing} 
          />
          <CustomCheckbox
            id="electricity"
            label="Electricity"
            name="electricity"
            checked={formData?.essential_utilities?.electricity}
            onChange={handleInputChange}
            error={formErrors.essential_utilities?.electricity}
            disabled={!isEditing} 
          />
          <CustomCheckbox
            id="gas"
            label="Gas"
            name="gas"
            checked={formData?.essential_utilities?.gas}
            onChange={handleInputChange}
            error={formErrors.essential_utilities?.gas}
            disabled={!isEditing} 
          />
          <CustomCheckbox
            id="garbage_disposal"
            label="Garbage Disposal"
            name="garbage_disposal"
            checked={formData?.essential_utilities?.garbage_disposal}
            onChange={handleInputChange}
            error={formErrors.essential_utilities?.garbage_disposal}
            disabled={!isEditing} 
          />
        </div>
      </div>

      <div className="border-b-2 border-gray-200"></div>

      <h5 className={`${styles.heading5} text-gray`}>Pricing Details</h5>

      <div className="flex flex-row gap-5">
        {/* Price Input */}
        <DynamicInput
           label="Price"
    type="text"
    name="price"
    value={currencyFormatter(formData.price)}
    onChange={handleInputChange}
    placeholder="$0"
    error={formErrors.price}
    width="w-full md:w-1/3"
    required={true}
    disabled={!isEditing}
    inputMode="numeric"
        />

        {/* Price Per Unit */}
       <DynamicInput
    label="Price Per Unit"
    type="text"
    name="price_per_unit"
    value={currencyFormatter(formData.price_per_unit)}
    readOnly
    placeholder="Auto-calculated"
    error={formErrors.price_per_unit}
    width="w-full md:w-1/3"
    required={true}
    disabled={!isEditing}
  />
        {/* Price Per Square Foot */}
       <DynamicInput
    label="Price Per Square Foot"
    type="text"
    name="price_per_square_foot"
    value={currencyFormatter(formData.price_per_square_foot)}
    readOnly
    placeholder="Auto-calculated"
    error={formErrors.price_per_square_foot}
    width="w-full md:w-1/3"
    required={true}
    disabled={!isEditing}
  />
      </div>
    </div>
  );
};

export default PropertyInformationForm;
