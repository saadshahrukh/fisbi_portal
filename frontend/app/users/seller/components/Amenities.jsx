import React, { useState, useEffect } from "react";
import styles from "@/app/styles/styles";
import { CustomCheckbox } from "@/app/components/DynamicComponents";

const indoorFeaturesResidential = [
  { id: "home-gym", name: "Home gym" },
  { id: "indoor-pool", name: "Indoor pool" },
  { id: "home-theater", name: "Home theater" },
  { id: "sauna", name: "Sauna" },
  { id: "wine-cellar", name: "Wine cellar" },
  { id: "game-room", name: "Game room" },
  { id: "library", name: "Library" },
  { id: "smart-home-system", name: "Smart home system" },
  { id: "walk-in-closets", name: "Walk-in closets" },
  { id: "fireplace", name: "Fireplace" },
];

const outdoorFeaturesResidential = [
  { id: "swimming-pool", name: "Swimming pool" },
  { id: "outdoor-kitchen", name: "Outdoor kitchen" },
  { id: "fire-pit", name: "Fire pit" },
  { id: "garden", name: "Garden" },
  { id: "patio", name: "Patio" },
  { id: "deck", name: "Deck" },
  { id: "playground", name: "Playground" },
  { id: "hot-tub", name: "Hot tub" },
  { id: "tennis-court", name: "Tennis court" },
  { id: "gazebo", name: "Gazebo" },
];

const climateControlResidential = [
  { id: "central-air-conditioning", name: "Central air conditioning" },
  { id: "underfloor-heating", name: "Underfloor heating" },
  { id: "humidifier", name: "Humidifier" },
  { id: "dehumidifier", name: "Dehumidifier" },
  { id: "ceiling-fans", name: "Ceiling fans" },
  { id: "programmable-thermostat", name: "Programmable thermostat" },
  { id: "solar-panels", name: "Solar panels" },
  { id: "heat-pump", name: "Heat pump" },
  { id: "double-glazed-windows", name: "Double-glazed windows" },
  { id: "zoned-hvac-systems", name: "Zoned HVAC systems" },
];

const generalPublicAmenitiesResidential = [
  { id: "on-site-property-management", name: "On-site property management" },
  { id: "pet-policies", name: "Pet policies" },
  { id: "concierge-services", name: "Concierge services" },
  { id: "laundry-facilities", name: "Laundry facilities" },
  { id: "community-events", name: "Community events" },
  { id: "mailroom-package-services", name: "Mailroom/package services" },
  { id: "secure-entry-systems", name: "Secure entry systems" },
  { id: "storage-units", name: "Storage units" },
  { id: "bike-storage", name: "Bike storage" },
  { id: "maintenance-services", name: "Maintenance services" },
];

const indoorFeaturesCommercial = [
  { id: "conference-rooms", name: "Conference rooms" },
  { id: "break-room", name: "Break room" },
  { id: "fitness-center", name: "Fitness center" },
  { id: "cafeteria", name: "Cafeteria" },
  { id: "reception-area", name: "Reception area" },
  { id: "high-speed-internet", name: "High-speed internet" },
  { id: "security-system", name: "Security system" },
  { id: "storage-space", name: "Storage space" },
  { id: "lounge-areas", name: "Lounge areas" },
  { id: "elevator", name: "Elevator" },
];

const outdoorFeaturesCommercial = [
  { id: "parking-lot", name: "Parking lot" },
  { id: "landscaping", name: "Landscaping" },
  { id: "outdoor-seating", name: "Outdoor seating" },
  { id: "bike-racks", name: "Bike racks" },
  { id: "charging-stations", name: "Charging stations" },
  { id: "signage-space", name: "Signage space" },
  { id: "security-cameras", name: "Security cameras" },
  { id: "smoking-area", name: "Smoking area" },
  { id: "waste-management", name: "Waste management" },
];

const climateControlCommercial = [
  { id: "central-hvac", name: "Central HVAC" },
  { id: "air-purification-systems", name: "Air purification systems" },
  { id: "energy-efficient-windows", name: "Energy-efficient windows" },
  { id: "smart-thermostats", name: "Smart thermostats" },
  { id: "radiant-heating", name: "Radiant heating" },
  { id: "ventilation-system", name: "Ventilation system" },
  { id: "zoned-heating-and-cooling", name: "Zoned heating and cooling" },
  { id: "insulation", name: "Insulation" },
  { id: "window-treatments", name: "Window treatments" },
  { id: "backup-generators", name: "Backup generators" },
];

const generalPublicAmenitiesCommercial = [
  { id: "on-site-property-management", name: "On-site property management" },
  { id: "24-7-security", name: "24/7 security" },
  { id: "cleaning-services", name: "Cleaning services" },
  {
    id: "conference-room-booking-system",
    name: "Conference room booking system",
  },
  { id: "mailroom-package-services", name: "Mailroom/package services" },
  { id: "business-center", name: "Business center" },
  { id: "event-space-rental", name: "Event space rental" },
  { id: "it-support", name: "IT support" },
  { id: "cafe-snack-bar", name: "Café or snack bar" },
  { id: "tenant-lounges", name: "Tenant lounges" },
];

const outdoorFeaturesLand = [
  { id: "roads-pathways", name: "Roads and pathways" },
  { id: "street-lighting", name: "Street lighting" },
  { id: "landscaping", name: "Landscaping" },
  { id: "parks", name: "Parks" },
  { id: "playgrounds", name: "Playgrounds" },
  { id: "utility-hookups", name: "Utility hookups" },
  { id: "drainage-systems", name: "Drainage systems" },
  { id: "parking-lots", name: "Parking lots" },
  { id: "fencing", name: "Fencing" },
  { id: "signage", name: "Signage" },
];

const climateControlLand = [
  { id: "irrigation-systems", name: "Irrigation systems" },
  {
    id: "energy-efficient-streetlights",
    name: "Energy-efficient streetlights",
  },
  { id: "solar-panels-infra", name: "Solar panels" },
  { id: "wind-turbines", name: "Wind turbines" },
  { id: "water-treatment-facilities", name: "Water treatment facilities" },
  { id: "green-roofs", name: "Green roofs" },
  { id: "shade-structures", name: "Shade structures" },
  { id: "reflective-pavement", name: "Reflective pavement" },
  { id: "tree-planting-programs", name: "Tree planting programs" },
];

const generalPublicAmenitiesLand = [
  { id: "zoning-regulations", name: "Zoning regulations" },
  {
    id: "environmental-impact-assessments",
    name: "Environmental impact assessments",
  },
  { id: "utilities-infrastructure", name: "Utilities infrastructure" },
  { id: "development-guidelines", name: "Development guidelines" },
  { id: "public-transit-access", name: "Public transit access" },
  { id: "emergency-services-access", name: "Emergency services access" },
  { id: "noise-ordinances", name: "Noise ordinances" },
  { id: "waste-disposal-services", name: "Waste disposal services" },
  { id: "pet-friendly-zones", name: "Pet-friendly zones" },
  { id: "community-centers", name: "Community centers" },
];

const defaultAmenities = [
  { id: "wifi", name: "Wi-Fi" },
  { id: "parking", name: "Parking" },
  { id: "security", name: "Security" },
  { id: "water-supply", name: "Water Supply" },
  { id: "electricity", name: "Electricity" },
  { id: "garden", name: "Garden" },
  { id: "waste-disposal-services", name: "Waste disposal services" },
  { id: "parks", name: "Parks" },
  { id: "backup-generators", name: "Backup generators" },
];

const Amenities = ({ formData, onChange, isEditing, formErrors = {} }) => {
  const [amenities, setAmenities] = useState();
  const handleCheckboxChange = (item, index, array) => {
    array[index].value = !array[index]?.value;
    setAmenities(Date.now());
  };

  function updateFeatureValuesInPlace(runtimeArray) {
    const valueMap = new Map(
      runtimeArray.map((item) => [item.name, item.value])
    );
    const allGroups = [
      indoorFeaturesResidential,
      outdoorFeaturesResidential,
      climateControlResidential,
      generalPublicAmenitiesResidential,
      indoorFeaturesCommercial,
      outdoorFeaturesCommercial,
      climateControlCommercial,
      generalPublicAmenitiesCommercial,
      outdoorFeaturesLand,
      climateControlLand,
      generalPublicAmenitiesLand,
      defaultAmenities,
    ];
    allGroups.forEach((group) => {
      group.forEach((feature) => {
        feature.value = valueMap.get(feature.name) ?? false;
      });
    });
  }

  useEffect(() => {
    if (formData?.amentiesOld?.length > 0) {
      updateFeatureValuesInPlace(formData.amentiesOld);
    }
  }, [formData?.amentiesOld]);

  useEffect(() => {
    if (formData.property_type === "Residential") {
      formData.amenties = indoorFeaturesResidential.concat(
        outdoorFeaturesResidential,
        climateControlResidential,
        generalPublicAmenitiesResidential
      );
    } else if (formData.property_type === "Commercial") {
      formData.amenties = indoorFeaturesCommercial.concat(
        outdoorFeaturesCommercial,
        climateControlCommercial,
        generalPublicAmenitiesCommercial
      );
    } else if (formData.property_type === "Land") {
      formData.amenties = outdoorFeaturesLand.concat(
        climateControlLand,
        generalPublicAmenitiesLand
      );
    } else {
      formData.amenties = defaultAmenities;
    }
  }, [amenities]);

  const renderCheckboxes = (data, category) => {
    return data.map((item, i) => (
      <CustomCheckbox
        key={item.id}
        id={item.id}
        label={item.name}
        checked={item.value ? item.value : false}
        onChange={() => handleCheckboxChange(item, i, category)}
        disabled={!isEditing}
      />
    ));
  };

  return (
    <div className="flex flex-col p-7 gap-5">
      {formData.property_type === "Residential" && (
        <div className="flex flex-row justify-between">
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>Indoor Features</h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                indoorFeaturesResidential,
                indoorFeaturesResidential
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              Outdoor Features
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                outdoorFeaturesResidential,
                outdoorFeaturesResidential
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              Climate Control & Energy
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                climateControlResidential,
                climateControlResidential
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              General Public Amenities
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                generalPublicAmenitiesResidential,
                generalPublicAmenitiesResidential
              )}
            </div>
          </div>
        </div>
      )}

      {formData.property_type === "Commercial" && (
        <div className="flex flex-row justify-between">
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>Indoor Features</h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                indoorFeaturesCommercial,
                indoorFeaturesCommercial
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              Outdoor Features
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                outdoorFeaturesCommercial,
                outdoorFeaturesCommercial
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              Climate Control & Facilities
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                climateControlCommercial,
                climateControlCommercial
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              General Public Amenities
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                generalPublicAmenitiesCommercial,
                generalPublicAmenitiesCommercial
              )}
            </div>
          </div>
        </div>
      )}

      {formData.property_type === "Land" && (
        <div className="flex flex-row justify-between">
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              Outdoor Features
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(outdoorFeaturesLand, outdoorFeaturesLand)}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>Climate Control</h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(climateControlLand, climateControlLand)}
            </div>
          </div>
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              General Public Amenities
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(
                generalPublicAmenitiesLand,
                generalPublicAmenitiesLand
              )}
            </div>
          </div>
        </div>
      )}

      {formData.property_type !== "Residential" &&
        formData.property_type !== "Commercial" &&
        formData.property_type !== "Land" && (
          <div className="flex flex-col gap-5">
            <h6 className={`${styles.paragraph} text-gray`}>
              General Amenities
            </h6>
            <div className="flex flex-col gap-2.5">
              {renderCheckboxes(defaultAmenities, defaultAmenities)}
            </div>
          </div>
        )}
    </div>
  );
};

export default Amenities;
