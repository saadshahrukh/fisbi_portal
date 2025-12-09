import React, { useEffect, useState } from "react";
import styles from "@/app/styles/styles";
import {
    DynamicInput,
    CustomCheckbox,
    DynamicDropdown,
} from "@/app/components/DynamicComponents";
import { PreferredContactTimeTable } from "@/app/components/Tables";
import Service from "@/app/lib/services/api.services";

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
    const [NeighborhoodCurrent, setNeighborhoodCurrent] = useState([]);
    const [NeighborhoodPermanent, setNeighborhoodPermanent] = useState([]);
    const [NeighborhoodMailing, setNeighborhoodMailing] = useState([]);
    const [isLoadingStates, setIsLoadingStates] = useState(false);
    const [isLoadingCities, setIsLoadingCities] = useState(false);
    const [isLoadingNeighborhood, setIsLoadingNeighborhood] = useState(false);
    const [error, setError] = useState(null);
    // const isNewUser = !userData?.id;
    const isNewUser = !userData?.id || Object.keys(initialUserData).length === 0;
    const canEdit = isNewUser || isEditable;
    // here i add useeffect for get current address or permenent address feild a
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


    useEffect(() => {
        if (userData?.current_city) {
            fetchNeighborhood(userData.current_city, "current");
        }
        if (userData?.permanent_city) {
            fetchNeighborhood(userData.permanent_city, "permanent");
        }
        if (userData?.mailing_city) {
            fetchNeighborhood(userData.mailing_city, "mailing");
        }
    }, [userData?.current_city, userData?.permanent_city, userData?.mailing_city]);


    useEffect(() => {
        setUserData(initialUserData);
    }, [initialUserData]);

    const handleInputChange = (e) => {
        const { name, checked, value, type } = e.target;

        let updatedData = {
            ...userData,
            [name]: type === "checkbox" ? checked : value,
        };

        if (name === "use_current_for_mailing") {
            if (checked) {
                updatedData = {
                    ...updatedData,
                    mailing_state: userData.current_state,
                    mailing_zipcode: userData.current_zipcode,
                    mailing_city: userData.current_city,
                    mailing_neighborhood: userData.current_neighborhood,
                    mailing_street_address: userData.current_street_address,
                    mailing_city_with_state: userData.current_city_with_state,
                };
            } else {
                updatedData = {
                    ...updatedData,
                    mailing_state: "",
                    mailing_zipcode: "",
                    mailing_city: "",
                    mailing_neighborhood: "",
                    mailing_street_address: "",
                    mailing_city_with_state: "",
                };
            }
        }

        // Handle "Use Current Address for Permanent Address" checkbox
        if (name === "use_current_for_permanent") {
            if (checked) {
                updatedData = {
                    ...updatedData,
                    permanent_state: userData.current_state,
                    permanent_zipcode: userData.current_zipcode,
                    permanent_city: userData.current_city,
                    permanent_neighborhood: userData.current_neighborhood,
                    permanent_street_address: userData.current_street_address,
                    permanent_city_with_state: userData.current_city_with_state,
                };
            } else {
                updatedData = {
                    ...updatedData,
                    permanent_state: "",
                    permanent_zipcode: "",
                    permanent_city: "",
                    permanent_neighborhood: "",
                    permanent_street_address: "",
                    permanent_city_with_state: "",
                };
            }
        }
        setUserData(updatedData);
        onChange(updatedData);
        return updatedData;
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

    const fetchNeighborhood = async (state, addressType) => {
        setIsLoadingNeighborhood(true);
        setError(null);

        try {
            const response = await services.get(
                "user/get-neighborhood?",
                `city=${state}`
            );
            if (!response.status) {
                throw new Error("Failed to fetch neighborhood");
            }
            switch (addressType) {
                case "current":
                    setNeighborhoodCurrent(response?.data || []);
                    break;
                case "permanent":
                    setNeighborhoodPermanent(response?.data || []);
                    break;
                case "mailing":
                    setNeighborhoodMailing(response?.data || []);
                    break;
                default:
                    break;
            }
        } catch (err) {
            console.error("Error fetching cities:", err);
            setError("Failed to fetch cities. Please try again.");
        } finally {
            setIsLoadingNeighborhood(false);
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
                };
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
                };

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
                };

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
                };
                fetchNeighborhood(selectedCity, addressType);
            } else if (addressType === "permanent") {
                updatedData = {
                    ...prevData,
                    permanent_city: selectedCity,
                    permanent_city_with_state: `${selectedCity}, ${prevData.permanent_state}`,
                };
                fetchNeighborhood(selectedCity, addressType);
            } else if (addressType === "mailing") {
                updatedData = {
                    ...prevData,
                    mailing_city: selectedCity,
                    mailing_city_with_state: `${selectedCity}, ${prevData.mailing_state}`,
                };
                fetchNeighborhood(selectedCity, addressType);
            }
            return updatedData;
        });
    };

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

    const handleGetPreferredTimes = (selectedDays) => {
        // Process the selectedDays object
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
            {/* Primary Contact Information */}
            <div className="flex flex-row gap-5">
                <DynamicInput
                    label="First Name"
                    type="text"
                    name="first_name"
                    // disabled={!isEditable}
                    disabled={!isEditable}
                    value={userData?.first_name || ""}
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
                    disabled={!isEditable}
                    value={userData?.last_name || ""}
                    onChange={handleInputChange}
                    error={formErrors.last_name}
                    width="w-full md:w-1/3"
                    placeholder="Enter Last Name"
                    required={true}
                />
                <DynamicInput
                    label="Company Name"
                    type="text"
                    name="company_name"
                    disabled={!isEditable}
                    value={userData?.company_name || ""}
                    onChange={handleInputChange}
                    error={formErrors.company_name}
                    width="w-full md:w-1/3"
                    placeholder="Enter Company Name"
                />
            </div>

            {/* Primary Contact Numbers */}
            <div className="flex flex-row gap-5">
                <DynamicInput
                    label="Company Title"
                    type="text"
                    name="company_title"
                    value={userData?.company_title || ""}
                    onChange={handleInputChange}
                    placeholder="Enter Company Title"
                    width="w-full md:w-1/3"
                    disabled={!userData?.company_name || !isEditable}
                    required={!!userData?.company_name}
                    error={formErrors.company_title}
                />
                <DynamicInput
                    label="Primary Contact Number"
                    type="text"
                    name="phone_number"
                    disabled={!isEditable}
                    value={
                        isEditable
                            ? userData?.phone_number || ""
                            : formatPhoneNumberToText(userData?.phone_number)
                    }
                    onChange={handleInputChange}
                    error={formErrors?.phone_number}
                    placeholder="Enter Primary Contact Number"
                    width="w-full md:w-1/3"
                    required={true}
                />
                <DynamicInput
                    label="Primary Email Address"
                    type="email"
                    name="email"
                    value={userData?.email || ""}
                    onChange={handleInputChange}
                    error={formErrors?.email}
                    disabled={userData?.new ? false : true}
                    placeholder="Enter Primary Email Address"
                    width="w-full md:w-1/3"
                    className={`${!userData?.new ? "bg-gray-100 cursor-not-allowed" : ""}`}
                    required={true}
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
                            error={formErrors.current_state}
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
                            placeholder={"Enter Zip Code"}
                            error={formErrors.zipCode}
                            width="w-full md:w-1/2"
                            maxLength={5}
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
                                    : citiesCurrent.map((city, index) => ({ value: city, label: city }))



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
                                isLoadingNeighborhood
                                    ? [{ value: "", label: "Loading..." }]
                                    : NeighborhoodCurrent.map((city, index) => ({
                                        value: city,
                                        label: city,
                                    }))
                            }
                            error={formErrors.neighborhood}
                            width="w-full md:w-1/2"
                            disabled={!userData?.current_city || !isEditable}
                            required={true}
                        />
                    </div>
                    {/* Street Address */}
                    <DynamicInput
                        label="Street Address"
                        name="current_street_address"
                        value={userData?.current_street_address}
                        onChange={handleInputChange}
                        placeholder="Enter Street Address"
                        error={formErrors.street_address}
                        width="w-full md:w-1/3"
                        disabled={!userData?.current_neighborhood || !isEditable}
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
                            disabled={
                                isLoadingStates ||
                                !!userData?.use_current_for_permanent ||
                                !isEditable
                            }
                            required={true}
                        />

                        <DynamicInput
                            label={"Zip Code"}
                            type="number"
                            id="permanent_zipcode"
                            name="permanent_zipcode"
                            maxLength={5}
                            value={userData?.permanent_zipcode}
                            onChange={handleInputChange}
                            placeholder="Enter Zip Code"
                            width="w-full md:w-1/2"


                            //     disabled={
                            //         !!userData?.use_current_for_permanent ||
                            //         !userData?.permanent_state || !isEditable
                            //     }
                            //     required={true}
                            //     maxLength={5}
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
                                    : citiesPermanent.map((city, index) => ({
                                        value: city,
                                        label: city,
                                    }))
                            }
                            error={formErrors.city}
                            width="w-full md:w-1/2"
                            //     disabled={
                            //         isLoadingCities ||
                            //         !userData?.permanent_state ||
                            //         !!userData?.use_current_for_permanent || !isEditable
                            //     }
                            //     required={true}
                            // />
                            disabled={
                                !isEditable ||
                                isLoadingCities ||
                                !userData?.permanent_zipcode
                            }
                            required={true}
                        />
                        <DynamicDropdown
                            label="Neighborhood"
                            name="permanent_neighborhood"
                            value={userData?.permanent_neighborhood}
                            onChange={handleInputChange}
                            options={
                                isLoadingNeighborhood
                                    ? [{ value: "", label: "Loading..." }]
                                    : NeighborhoodPermanent?.map((city, index) => ({
                                        value: city,
                                        label: city,
                                    }))
                            }
                            width="w-full md:w-1/2"
                            disabled={
                                !!userData?.use_current_for_permanent ||
                                !userData?.permanent_city || !isEditable
                            }
                            required={true}
                        />
                    </div>

                    {/* Street Address */}
                    <DynamicInput
                        label="Street Address"
                        name="permanent_street_address"
                        value={userData?.permanent_street_address}
                        onChange={handleInputChange}
                        placeholder="Enter Street Address"
                        error={formErrors.permanent_street_address}
                        width="w-full md:w-1/3"
                        disabled={
                            !!userData?.use_current_for_permanent ||
                            !userData?.permanent_neighborhood || !isEditable
                        }
                        required={true}
                    />
                </div>
                {/* Checkbox for Permanent Address */}
                <CustomCheckbox
                    label="Use Current Address for Permanent Address"
                    id="use_current_for_permanent"
                    name="use_current_for_permanent"
                    checked={userData?.use_current_for_permanent}
                    onChange={handleInputChange}
                    disabled={!isEditable}
                />
            </div>

            {/* Mailing Address */}
            <div className="flex flex-col gap-5">
                <h6 className={`${styles.heading6} text-gray`}>Mailing Address</h6>

                <div className="flex flex-row gap-5">
                    {/* State and Zip Code */}
                    <div className="flex flex-row gap-2.5 w-full md:w-1/3">
                        {/* State */}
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
                            disabled={
                                isLoadingStates ||
                                !!userData?.use_current_for_mailing ||
                                !isEditable
                            }
                            required={true}
                        />

                        <DynamicInput
                            label="Zip Code"
                            type="number"
                            name="mailing_zipcode"
                            value={userData?.mailing_zipcode}
                            onChange={handleInputChange}
                            placeholder="Enter Zip Code"
                            width="w-full md:w-1/2"
                            //     disabled={
                            //         !!userData?.use_current_for_mailing || !userData?.mailing_state || !isEditable
                            //     }
                            //     required={true}
                            //     maxLength={5}
                            // />
                            disabled={!isEditable || !userData?.mailing_state}
                            required={true}
                            maxLength={5}
                        />
                    </div>

                    {/* City and Neighborhood */}
                    <div className="flex flex-row gap-2.5 w-full md:w-1/3">
                        {/* City */}
                        <DynamicDropdown
                            label="City"
                            name="mailing_city"
                            value={userData?.mailing_city}
                            onChange={(e) => handleCitySelection(e, "mailing")}
                            options={
                                isLoadingCities
                                    ? [{ value: "", label: "Loading..." }]
                                    : citiesMailing.map((city, index) => ({
                                        value: city,
                                        label: city,
                                    }))
                            }
                            error={formErrors.city}
                            width="w-full md:w-1/2"

                            disabled={
                                !isEditable ||
                                isLoadingCities ||
                                !userData?.mailing_zipcode
                            }
                            required={true}
                        />
                        <DynamicDropdown
                            label="Neighborhood"
                            name="mailing_neighborhood"
                            value={userData?.mailing_neighborhood}
                            onChange={handleInputChange}
                            options={
                                isLoadingNeighborhood
                                    ? [{ value: "", label: "Loading..." }]
                                    : NeighborhoodMailing.map((city, index) => ({
                                        value: city,
                                        label: city,
                                    }))
                            }
                            width="w-full md:w-1/2"
                            disabled={
                                !!userData?.use_current_for_mailing || !userData?.mailing_city || !isEditable
                            }
                            required={true}
                        />
                    </div>

                    {/* Street Address */}
                    <DynamicInput
                        label="Street Address"
                        name="mailing_street_address"
                        value={userData?.mailing_street_address}
                        onChange={handleInputChange}
                        placeholder="Enter Street Address"
                        error={formErrors.mailing_street_address}
                        width="w-full md:w-1/3"
                        disabled={
                            !!userData?.use_current_for_mailing ||
                            !userData?.mailing_neighborhood || !isEditable
                        }
                        required={true}
                    />
                </div>
                {/* Checkbox for Mailing Address */}
                <CustomCheckbox
                    label={"Use Current Address for Mailing Address"}
                    id="use_current_for_mailing"
                    name="use_current_for_mailing"
                    checked={userData?.use_current_for_mailing}
                    onChange={handleInputChange}
                    disabled={!isEditable}
                />
            </div>

            {/* Preferred Contact Time */}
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