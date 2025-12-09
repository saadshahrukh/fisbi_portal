"use client";

import React, { useEffect, useState } from "react";
import styles from "@/app/styles/styles";
import { useSearchParams ,  useRouter  } from "next/navigation";
import SiteVisitRibbon from "@/app/users/concierge/components/SiteVisitRibbon";
import { useNotification } from "@/app/lib/utils/NotificationContext";
import {
  DynamicInput,
  DynamicDropdown,
  LookUp,
} from "@/app/components/DynamicComponents";
import { AiOutlineSearch, AiOutlineClose } from "react-icons/ai";
import Service from "@/app/lib/services/api.services";
import Attachments from "@/app/users/concierge/components/Attachments";
import AlertPopup from "@/app/shared/components/AlertPopup";

const services = new Service();

export const SiteVisitRequestsView = () => {
  const router = useRouter();
  const [showAlertPopup, setShowAlertPopup] = useState(false);
  const [alertType, setAlertType] = useState("");
  const [isEditable, setIsEditable] = useState(false);

  const { showNotificationPopup } = useNotification();
  const searchParams = useSearchParams();
  const visitId = searchParams.get("id");

  const getFormattedToday = () => {
    const date = new Date();
    return `${String(date.getMonth() + 1).padStart(2, "0")}/${String(
      date.getDate()
    ).padStart(2, "0")}/${date.getFullYear()}`;
  };

  const initialFormData = {
    propertyId: null,
    agentId: null,
    userId: null,
    propertyName: { value: "", disabled: false },
    propertyOwner: { value: "", disabled: false },
    assignAgent: { value: "", disabled: false },
    requester: { value: localStorage.getItem("username"), disabled: true },
    requestDate: { value: "", disabled: true },
    scheduledVisitTime: { value: "", disabled: false },
    time: { value: "", disabled: false },
    streetAddress: { value: "", disabled: false },
    neighborhood: { value: "", disabled: false },
    city: { value: "", disabled: false },
    state: { value: "", disabled: false },
    zipCode: { value: "", disabled: false },
    notes: { value: "", disabled: false },
  };

  const [formData, setFormData] = useState({
    propertyId: null,
    agentId: null,
    userId: null,
    propertyName: { value: "", disabled: false },
    propertyOwner: { value: "", disabled: false },
    assignAgent: { value: "", disabled: false },
    requester: { value: localStorage.getItem("username"), disabled: true },
    requestDate: { value: getFormattedToday(), disabled: true },
    scheduledVisitTime: { value: "", disabled: true },
    time: { value: "time", disabled: true },
    streetAddress: { value: "", disabled: true },
    neighborhood: { value: "", disabled: true },
    city: { value: "", disabled: true },
    state: { value: "", disabled: true },
    zipCode: { value: "", disabled: true },
    notes: { value: "", disabled: true },
  });

  const [selectedAgent, setSelectedAgent] = useState(null);
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [selectedProperty, setSelectedProperty] = useState(null);

  const [propertyList, setPropertyList] = useState([]);
  const [propertyOwnerList, setPropertyOwnerList] = useState([]);
  const [agentList, setAgentList] = useState([]);
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [neighborhoods, setNeighborhoods] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loading, setLoading] = useState(true);

  // Neighborhood load
  useEffect(() => {
    if (!formData.city.value) return;
    const fetchNeighborhoods = async () => {
      try {
        const res = await services.get(
          `user/get-neighborhood?city=${formData.city.value}`
        );
        if (res.status) setNeighborhoods(res.data);
      } catch (err) {
        console.error("Failed to load neighborhoods:", err);
      }
    };
    fetchNeighborhoods();
  }, [formData.city.value]);

  // States
  useEffect(() => {
    const fetchStates = async () => {
      try {
        const res = await services.get("user/get-state-or-cities?states=true");
        if (res.status) setStates(res.data);
      } catch (err) {
        console.error("Failed to load states:", err);
      }
    };
    fetchStates();
  }, []);

  // Cities
  useEffect(() => {
    if (!formData.state.value) return;
    const fetchCities = async () => {
      try {
        const res = await services.get(
          `user/get-state-or-cities?states=${formData.state.value}&cities=true`
        );
        if (res.status) setCities(res.data);
      } catch (err) {
        console.error("Failed to load cities:", err);
      }
    };
    fetchCities();
  }, [formData.state.value]);

  // Load existing or new
  useEffect(() => {
    if (visitId === "new") {
      setIsEditable(true);
      setFormData({
        ...initialFormData,
        requestDate: { value: new Date().toLocaleDateString(), disabled: true },
      });
      setLoading(false);
    } else if (visitId) {
      setIsEditable(false);
      setLoading(true);
      services
        .get(`concierge/get-specific-site-visit/${visitId}`)
        .then((result) => {
          if (result?.status && result.siteVisitRequest) {
            const v = result.siteVisitRequest;
            setFormData({
              propertyId: v.property_id?._id || null,
              propertyName: {
                value: v.property_id?.property_name || "",
                disabled: true,
              },
              userId: v.user_id?._id || null,
              propertyOwner: {
                value: v.user_id
                  ? `${v.user_id?.first_name || ""} ${
                      v.user_id?.last_name || ""
                    }`
                  : "",
                disabled: true,
              },
              agentId: v.agent_id?._id || null,
              assignAgent: {
                value: v.agent_id
                  ? `${v.agent_id?.first_name || ""} ${
                      v.agent_id?.last_name || ""
                    }`
                  : "",
                disabled: true,
              },
              requester: {
                value: `${v.concierge_id?.first_name || ""} ${
                  v.concierge_id?.last_name || ""
                }`,
                disabled: true,
              },
              requestDate: {
                value: new Date(v.create_at).toLocaleDateString(),
                disabled: true,
              },
              scheduledVisitTime: {
                value: v.time
                  ? new Date(v.time).toISOString().split("T")[0]
                  : "",
                disabled: true,
              },
              time: {
                value: v.time
                  ? new Date(v.time).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "",
                disabled: true,
              },
              streetAddress: { value: v.street_address || "", disabled: true },
              neighborhood: { value: v.neighborhood || "", disabled: true },
              city: { value: v.city || "", disabled: true },
              state: { value: v.state || "", disabled: true },
              zipCode: { value: v.zip_code || "", disabled: true },
              notes: { value: v.note || "", disabled: true },
            });

            setSelectedProperty({
              id: v.property_id?._id,
              property_name: v.property_id?.property_name,
            });
            setSelectedOwner(
              v.user_id
                ? {
                    id: v.user_id?._id,
                    first_name: v.user_id?.first_name,
                    last_name: v.user_id?.last_name,
                  }
                : null
            );
            setSelectedAgent(
              v.agent_id
                ? {
                    id: v.agent_id?._id,
                    first_name: v.agent_id?.first_name,
                    last_name: v.agent_id?.last_name,
                  }
                : null
            );
          } else {
            console.error("No data for site‑visit:", result);
          }
        })
        .catch((err) => console.error("Fetch failed:", err))
        .finally(() => setLoading(false));
    }
  }, [visitId]);

  // General search call
  async function getApiCall(search, type) {
    try {
      let secondPart = "";
      let result;
      if (type === "PropertyName") {
        if (formData?.userId) secondPart = `userId=${formData?.userId}&`;
        secondPart += `search=${search}`;
        result = await services.get("property/get-search-property?", secondPart);
        if (result?.status) {
          setPropertyList(
            result?.properties?.map((item) => ({
              id: item.property_generated_id,
              username: item.property_owner,
              _id: item._id,
            }))
          );
        } else setPropertyList([]);
      } else if (type === "PropertyOwner") {
        if (formData?.userId) secondPart = `userId=${formData?.userId}&`;
        secondPart += `search=${search}`;
        result = await services.get("property/get-search-property?", secondPart);
        if (result?.status) {
          setPropertyOwnerList(
            result?.properties?.map((item) => ({
              id: item.property_generated_id,
              username: item.property_owner,
              _id: item._id,
            }))
          );
        } else setPropertyOwnerList([]);
      } else if (type === "AssignAgent") {
        secondPart = `search=${search}`;
        result = await services.get("concierge/get-search-agent/", secondPart);
        if (result?.status) {
          setAgentList(
            result?.agents?.map((item) => ({
              id: item._id,
              username: `${item?.first_name} ${item?.last_name}`,
            }))
          );
        } else setAgentList([]);
      }
    } catch (error) {
      console.error("API Call Failed:", error);
    }
  }

  const handleInputChange = ({ target: { name, value } }) => {
    setFormData((prevData) => ({
      ...prevData,
      [name]: { ...prevData[name], value },
    }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      const payload = {
        propertyId: formData.propertyId,
        type: "seller",
        conciergeId: localStorage.getItem("id"),
        agentId: formData.agentId,
        userId: formData.userId,
        street_address: formData.streetAddress.value,
        neighborhood: formData.neighborhood.value,
        city: formData.city.value,
        state: formData.state.value,
        zip_code: formData.zipCode.value,
        scheduled_visit_time: formData.scheduledVisitTime.value,
        request_date: formData.requestDate.value,
        time: combineDateAndTime(
          formData.scheduledVisitTime.value,
          convertTo24Hour(formData.time.value)
        ),
        note: formData.notes.value,
      };

      function combineDateAndTime(dateStr, timeStr) {
        if (!dateStr || !timeStr) return "";
        if (timeStr.length === 5) timeStr = timeStr + ":00";
        return `${dateStr}T${timeStr}`;
      }
      function convertTo24Hour(timeStr) {
        if (!timeStr) return "";
        const [time, modifier] = timeStr.split(" ");
        if (!time || !modifier) return timeStr;
        let [hours, minutes] = time.split(":").map(Number);
        if (modifier === "PM" && hours !== 12) hours += 12;
        if (modifier === "AM" && hours === 12) hours = 0;
        return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
          2,
          "0"
        )}`;
      }

      let response;
      if (visitId === "new" || !visitId) {
        response = await services.post(
          "concierge/create-site-visit-request",
          payload
        );
         if (response?.status) {
    // Assume API returns new record object or id
    const newId =
      response.siteVisitRequest?._id ||
      response.data?._id ||
      response._id ||
      response.id;
    if (newId) {
      // URL update so component re-runs useEffect in "view mode"
      router.replace(`/users/concierge/site-visit?id=${newId}`);
    }
  }
      } else {
        response = await services.post(
          `concierge/update-site-visit/${visitId}`,
          payload
        );
      }

      if (response.status) {
        showNotificationPopup(
          "Success",
          visitId === "new"
            ? "Site visit request submitted successfully."
            : "Site visit request updated successfully.",
          "border-green-400",
          "success"
        );
        setIsEditable(false);
      } else {
        throw new Error(response.message || "Failed to submit request.");
      }
    } catch (error) {
      showNotificationPopup(
        "Error",
        error.message || "Something went wrong during submission.",
        "border-red-400",
        "danger"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefresh = () => {
    setAlertType("refresh");
    setShowAlertPopup(true);
  };

  const handleEdit = () => {
    setAlertType("edit");
    setShowAlertPopup(true);
  };

  return (
    <div className="flex flex-col w-full gap-5">
      <SiteVisitRibbon
        onSave={handleSubmit}
        onEdit={handleEdit}
        onRefresh={handleRefresh}
        setShowAlertPopup={setShowAlertPopup}
        alertType={alertType}
        setAlertType={setAlertType}
        isEditable={isEditable}
      />

      <div className="bg-white rounded-lg shadow p-5">
        <div className="flex flex-row pb-6">
          <h5 className={`${styles.heading5}`}>New Site Visit Request</h5>
        </div>

        {/* Property / Owner / Agent */}
        <div className="flex flex-row gap-5">
          {/* Property */}
          <div className="w-full md:w-1/3">
         <label className="block text-sm font-medium text-gray-700 mb-1">
  Property Name <span className="text-red-500">*</span>
</label>
            {!selectedProperty ? (
              <div className="relative">
                <LookUp
                  apiEndpoint="property/get-search-property"
                  dataKey="properties"
                  displayFields={["property_generated_id", "property_name"]}
                  displayValueKey="property_name"
                  selectedId={selectedProperty}
                  onCardClick={(item) => {
                    setSelectedProperty(item);
                    setFormData((f) => ({
                      ...f,
                      propertyId: item._id,
                      propertyName: { ...f.propertyName, value: item.property_name },
                    }));
                  }}
                  extraParams={
                    selectedOwner
                      ? { userType: "property", userId: selectedOwner._id }
                      : { userType: "property" }
                  }
                  lockDropdown={!!selectedProperty}
                  disabled={!isEditable}
                />
              </div>
            ) : (
              <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2">
                <div className="inline-flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  <span className="truncate mr-2">
                    {formData.propertyName.value}
                  </span>
                  <AiOutlineClose
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedProperty(null);
                      setFormData((f) => ({
                        ...f,
                        propertyId: null,
                        propertyName: { ...f.propertyName, value: "" },
                      }));
                    }}
                  />
                </div>
                <AiOutlineSearch className="text-gray-400" />
              </div>
            )}
          </div>

          {/* Owner */}
            <div className="w-full md:w-1/3">
               <label className="block text-sm font-medium text-gray-700 mb-1">
  Property Owner <span className="text-red-500">*</span>
</label>
              {!selectedOwner ? (
                <LookUp
                  apiEndpoint="property/get-search-property"
                  dataKey="properties"
                  displayFields={["first_name", "last_name"]}
                  displayValueKey="first_name"
                  selectedId={selectedOwner}
                  onCardClick={(item) => {
                    setSelectedOwner(item);
                    setFormData((f) => ({
                      ...f,
                      userId: item._id,
                      propertyOwner: {
                        ...f.propertyOwner,
                        value: `${item.first_name} ${item.last_name}`,
                      },
                    }));
                  }}
                  extraParams={
                    selectedProperty
                      ? { userType: "user", userId: selectedProperty.user_id }
                      : { userType: "seller" }
                  }
                  lockDropdown={!!selectedOwner}
                  disabled={!isEditable}
                />
              ) : (
                <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2">
                  <div className="inline-flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                    <span className="truncate mr-2">
                      {formData.propertyOwner.value}
                    </span>
                    <AiOutlineClose
                      className="cursor-pointer"
                      onClick={() => {
                        setSelectedOwner(null);
                        setFormData((f) => ({
                          ...f,
                          userId: null,
                          propertyOwner: { ...f.propertyOwner, value: "" },
                        }));
                      }}
                    />
                  </div>
                  <AiOutlineSearch className="text-gray-400" />
                </div>
              )}
            </div>

          {/* Agent */}
          <div className="w-full md:w-1/3 relative">
               <label className="block text-sm font-medium text-gray-700 mb-1">
  Assign Agent <span className="text-red-500">*</span>
</label>
            {!selectedAgent ? (
             <LookUp
  apiEndpoint="/concierge/get-search-agent"
  dataKey="agents"
  displayFields={["first_name", "last_name"]}
  displayValueKey="first_name"
  value={formData.assignAgent.value}           // controlled value!
  onInputChange={(val) =>
    setFormData((f) => ({
      ...f,
      assignAgent: { ...f.assignAgent, value: val },
    }))
  }
  onCardClick={(user) => {
    setSelectedAgent(user);
    setFormData((f) => ({
      ...f,
      agentId: user._id,
      assignAgent: {
        ...f.assignAgent,
        value: `${user.first_name} ${user.last_name}`,
      },
    }));
  }}
  disabled={!isEditable}
/>

            ) : (
              <div className="flex items-center justify-between border border-gray-300 rounded-lg px-3 py-2">
                <div className="inline-flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full">
                  <span className="truncate mr-2">
                    {formData.agent?.value ||
                      `${selectedAgent.first_name} ${selectedAgent.last_name}`}
                  </span>
                  <AiOutlineClose
                    className="cursor-pointer"
                    onClick={() => {
                      setSelectedAgent(null);
                      setFormData((f) => ({
                        ...f,
                        agentId: null,
                        agent: { ...f.agent, value: "" },
                      }));
                    }}
                  />
                </div>
                <AiOutlineSearch className="text-gray-400" />
              </div>
            )}
          </div>
        </div>

        {/* Requester / Dates */}
        <div className="flex flex-row gap-5 pt-6">
          <DynamicInput
            label="Requester"
            type="text"
            name="requester"
            value={formData.requester.value}
            onChange={handleInputChange}
            icon={<AiOutlineSearch />}
            width="w-full md:w-1/3"
            placeholder="Enter Requester Name"
            required={true}
            disabled={!isEditable}
          />
          <DynamicInput
            label="Request Date"
            type="text"
            name="requestDate"
            value={formData.requestDate.value}
            onChange={handleInputChange}
            width="w-full md:w-1/3"
            placeholder="Enter Request Date"
            required={true}
            disabled={!isEditable}
          />
          <div className="flex flex-row gap-6 w-full md:w-1/3 items-end">
            <div className="w-full md:w-1/2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Scheduled Visit Date
              </label>
           <input
  type="date"
  disabled={!isEditable}
  className={`border border-gray-500 rounded-md px-3 py-2 w-full
    ${!isEditable ? "bg-gray-100 text-gray-400 cursor-not-allowed" : ""}
  `}
  value={formData.scheduledVisitTime.value}
  min={new Date().toISOString().split("T")[0]}
  onChange={(e) =>
    setFormData((prev) => ({
      ...prev,
      scheduledVisitTime: {
        ...prev.scheduledVisitTime,
        value: e.target.value,
      },
    }))
  }
/>

            </div>

            <DynamicDropdown
              name="time"
              value={formData.time.value}
              onChange={handleInputChange}
              width="w-full md:w-1/2"
              disabled={!isEditable}
              placeholder="Select Time Slot"
              options={[
                { value: "09:00 AM", label: "09:00 AM" },
                { value: "10:00 AM", label: "10:00 AM" },
                { value: "11:00 AM", label: "11:00 AM" },
                { value: "12:00 PM", label: "12:00 PM" },
                { value: "01:00 PM", label: "01:00 PM" },
                { value: "02:00 PM", label: "02:00 PM" },
                { value: "03:00 PM", label: "03:00 PM" },
                { value: "04:00 PM", label: "04:00 PM" },
                { value: "05:00 PM", label: "05:00 PM" },
              ]}
            />
          </div>
        </div>

        {/* Address */}
        <div className="flex flex-row gap-5 pt-6">
          <DynamicInput
            label="Street Address"
            type="text"
            name="streetAddress"
            value={formData.streetAddress.value}
            onChange={handleInputChange}
            width="w-full md:w-1/3"
            placeholder="Enter Street Address"
            required={true}
            disabled={!isEditable}
          />
          <div className="flex flex-row gap-5 w-full md:w-1/3">
            <DynamicDropdown
              label="State"
              name="state"
              value={formData.state.value}
              onChange={handleInputChange}
              width="w-full md:w-1/2"
              options={states.map((s) => ({ label: s, value: s }))}
              placeholder="Select State"
              required
              disabled={!isEditable}
            />
            <DynamicDropdown
              label="City"
              name="city"
              value={formData.city.value}
              onChange={handleInputChange}
              width="w-full md:w-1/2"
              options={cities.map((c) => ({ label: c, value: c }))}
              placeholder="Select City"
              required
              disabled={!isEditable}
            />
          </div>
          <DynamicDropdown
            label="Neighborhood"
            name="neighborhood"
            value={formData.neighborhood.value}
            onChange={handleInputChange}
            width="w-full md:w-1/2"
            options={neighborhoods.map((n) => ({ label: n, value: n }))}
            placeholder="Select Neighborhood"
            required={true}
            disabled={!isEditable}
          />
          <div className="flex flex-row gap-5 w-full md:w-1/3">
            <DynamicInput
              label="Zip Code"
              type="text"
              name="zipCode"
              value={formData.zipCode.value}
              onChange={handleInputChange}
              width="w-full md:w-1/2"
              placeholder="Enter Zip Code"
              required={true}
              disabled={!isEditable}
            />
          </div>
        </div>

        {/* Notes */}
        <div className="flex flex-row gap-5 w-full pt-6">
       <DynamicInput
  label="Notes"
  type="textarea"
  name="notes"
  value={formData.notes.value}
  onChange={handleInputChange}
  disabled={!isEditable}
  width="w-full"
  placeholder="Please write some detailed notes"
/>

        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-5">
        <Attachments />
      </div>

      {showAlertPopup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
          <AlertPopup
            imageUrl="/images/examination.gif"
            headingText={
              alertType === "edit"
                ? "Are you sure you want to edit this record?"
                : alertType === "delete"
                ? "Are you sure you want to delete this record?"
                : "You may lose unsaved data. Do you want to refresh the page?"
            }
            button1Text="No"
            button2Text="Yes"
            isVisible={showAlertPopup}
            onClose={(action) => {
              if (action === "trigger") {
                if (alertType === "edit") setIsEditable(true);
                // TODO: handle other alert types
              }
              setShowAlertPopup(false);
              setAlertType("");
            }}
          />
        </div>
      )}
    </div>
  );
};
