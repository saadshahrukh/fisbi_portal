import React, { useEffect, useState } from "react";
import {
  DynamicInput,
  CustomRadioButton,
  UserCard,
  LookUp,
} from "@/app/components/DynamicComponents";
import { MdOutlineSearch } from "react-icons/md";
import { useSearchParams } from "next/navigation";
import Service from "@/app/lib/services/api.services";

const service = new Service();

function BasicInformation({
  uploadData,
  onChange,
  formErrors,
  dealId,
  propertyId,
}) {
  console.dir(uploadData, "uploadData");
  const [userData, setUserData] = useState(
    { ...uploadData } || {
      property_name: "",
      property_owner: "",
      buyer_name: "",
      price: "",
      purchase_price: "",
      earnest_money_deposit: "",
      inspection_contingency_period: "",
      closing_period: "",
      acceptance_date: "",
      contact_expiry: "",
      terms: "",
      loan_contingency: "",
    }
  );

  const [dropdownData, setDropdownData] = useState({
    propertyList: [],
    propertyOwnerList: [],
    buyerNameList: [],
  });

  const [prevValues, setPrevValues] = useState({});
  const isDisabled = !!dealId;
  const searchParams = useSearchParams();

  useEffect(() => {
    setPrevValues({});
  }, []);

  const formatPrice = (price) => {
    if (isNaN(price)) return "$0"; // Return "$0" instead of "$0.00" for non-numeric values
    const priceString = price.toFixed(2).toString();
    const parts = priceString.split(".");
    const integerPart = parts[0]
      .split("")
      .reverse()
      .map((digit, index) =>
        index > 0 && index % 3 === 0 ? `${digit},` : digit
      )
      .reverse()
      .join("");

    // If the decimal part is "00", just omit it
    return parts[1] === "00"
      ? `$${integerPart}`
      : `$${integerPart}.${parts[1]}`;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (
      name === "price" ||
      name === "purchase_price" ||
      name === "earnest_money_deposit"
    ) {
      const rawValue = parseFloat(value.replace(/[^\d.-]/g, "")); // Remove any non-numeric characters
      const formattedValue = formatPrice(rawValue); // Format for display
      const updatedData = {
        ...userData,
        [name]: formattedValue, // Store formatted value for display
        [`${name}_raw`]: rawValue, // Store raw value for further processing
      };
      setUserData(updatedData);
      uploadData = { ...uploadData, ...updatedData };
      onChange(updatedData);
    } else {
      const updatedData = { ...userData, [name]: value };
      setUserData(updatedData);
      onChange(updatedData);
    }
  };

  useEffect(() => {
    const { property_name, property_owner, buyer_name } = userData;
    const dataToFetch = [
      { field: "property_name", value: property_name, list: "propertyList" },
      {
        field: "property_owner",
        value: property_owner,
        list: "propertyOwnerList",
      },
      { field: "buyer_name", value: buyer_name, list: "buyerNameList" },
    ];

    dataToFetch.forEach(({ field, value, list }) => {
      if (value && prevValues[field] !== value) {
        fetchData(value, field, list);
      }
    });

    setPrevValues(userData);
  }, [userData]);

  useEffect(() => {
    if (propertyId) {
      fetchProperty(propertyId);
    }
  }, [propertyId]);

  const fetchData = (search, type, listKey) => {
    const endpoints = {
      property_name: "property/get-search-property",
      property_owner: "concierge/get-search-seller",
      buyer_name: "concierge/get-search-buyer/",
    };

    service
      .get(`${endpoints[type]}?search=${search}`)
      .then((result) => {
        setDropdownData((prev) => ({
          ...prev,
          [listKey]: result?.status
            ? result[listKey]?.map((item) => ({
              id: item._id,
              username: `${item.first_name} ${item.last_name}`,
            }))
            : [],
        }));
      })
      .catch((error) => {
        console.error(`Error fetching ${type}:`, error);
        setDropdownData((prev) => ({ ...prev, [listKey]: [] }));
      });
  };

  const handleCardSelect = (selectedUser, type) => {
    const fieldsMap = {
      property_name: "property_name",
      property_owner: "property_owner",
      buyer_name: "buyer_name",
    };

    setUserData((prev) => ({
      ...prev,
      [fieldsMap[type]]: selectedUser.username,
    }));
  };

  const fetchProperty = (propertyId) => {
    service
      .get(`property/get-specific-property/${propertyId}`)
      .then((result) => {
        if (result?.status) {
          const property = result.property;
          setUserData((prev) => ({
            ...prev,
            property_name: property.property_name || "",
            property_owner: property.property_owner || "",
            price: formatPrice(property.price),
          }));
        } else {
          throw new Error(result?.message || "Unable to fetch property data.");
        }
      })
      .catch((error) => {
        console.error("Error fetching property data:", error.message);
      });
  };

  const mapUserDataToUploadData = () => {
    const mappedData = { ...userData };
    // Make sure you send the raw price values for uploading
    mappedData.purchase_price = userData.purchase_price_raw;
    mappedData.earnest_money_deposit = userData.earnest_money_deposit_raw;
    setUploadData(mappedData);
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      <div className="flex flex-row gap-5">
        {[
          {
            label: "Property Name",
            name: "property_name",
            listKey: "propertyList",
            whichCard: "Property",
          },
          {
            label: "Property Owner",
            name: "property_owner",
            listKey: "propertyOwnerList",
            whichCard: "Seller",
          },
          {
            label: "Buyer Name",
            name: "buyer_name",
            listKey: "buyerNameList",
            whichCard: "Buyer",
            disabled: !userData.propertyId,
          },
        ].map(({ label, name, listKey, whichCard, disabled = false }) => (
          <div key={name} className="w-full md:w-1/3 relative">
            <DynamicInput
              label={label}
              type="text"
              name={name}
              value={userData[name] || ""}
              onChange={handleInputChange}
              icon={<MdOutlineSearch />}
              width="w-full"
              placeholder={`Enter ${label}`}
              required
              disabled={isDisabled || disabled}
            />
            {dropdownData[listKey]?.length > 0 && !dealId && (
              <div className="absolute bg-white w-full z-10">
                <LookUp
                  users={dropdownData[listKey]}
                  whichCard={whichCard}
                  onCardClick={(selectedUser) =>
                    handleCardSelect(selectedUser, name)
                  }
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Price and Time Information */}
      <div className="flex flex-row gap-5">
        {[
          {
            label: "Property Price",
            name: "price",
            type: "text",
            disabled: true,
          },
          {
            label: "Purchase Price",
            name: "purchase_price",
            type: "text",
            disabled: false,
          },
          {
            label: "Earnest Money Deposit",
            name: "earnest_money_deposit",
            type: "text",
            disabled: false,
          },
        ].map(({ label, name, type, disabled }) => (
          <DynamicInput
            key={name}
            label={label}
            type={type}
            name={name}
            value={userData[name] || ""}
            onChange={handleInputChange}
            width="w-full md:w-1/3"
            placeholder={`Enter ${label}`}
            disabled={disabled}
            required
          />
        ))}
      </div>

      {/* Inspection and Closing Information */}
      <div className="flex flex-row gap-5">
        {[
          {
            label: "Inspection Contingency Period",
            name: "inspection_contingency_period",
            type: "number",
          },
          { label: "Closing Period", name: "closing_period", type: "number" },
          { label: "Acceptance Date", name: "acceptance_date", type: "date" },
        ].map(({ label, name, type }) => (
          <DynamicInput
            key={name}
            label={label}
            type={type}
            name={name}
            value={userData[name] || ""}
            onChange={handleInputChange}
            width="w-full md:w-1/3"
            placeholder={`Enter ${label}`}
            required
          />
        ))}
      </div>

      <DynamicInput
        label="LOI to Contract Expiration Period"
        type="number"
        name="contact_expiry"
        value={userData.contact_expiry || ""}
        onChange={handleInputChange}
        width="w-full"
        placeholder="Number of Business Days"
        required
      />

      <CustomRadioButton
        name="terms"
        options={[
          { value: "all_cash", label: "All Cash" },
          { value: "new_loan", label: "New Loan" },
          { value: "seller_financing", label: "Seller Financing" },
        ]}
        selectedValue={userData.terms || ""}
        onChange={handleInputChange}
        error={formErrors?.terms}
        legend="Terms"
      />

      {userData.terms === "new_loan" && (
        <DynamicInput
          label="Loan Contingency Period"
          type="number"
          name="loan_contingency"
          value={userData.loan_contingency || ""}
          onChange={handleInputChange}
          width="w-full"
          placeholder="Number of Business Days"
          required
        />
      )}

    </div>
  );
}

export default BasicInformation;