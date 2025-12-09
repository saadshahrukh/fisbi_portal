import React from "react";
import {
  BiMap,
  BiBed,
  BiBath,
  BiRuler,
  BiBuildingHouse,
  BiCar,
  BiShareAlt,
} from "react-icons/bi";
import styles from "@/app/styles/styles";
import Image from "next/image";

// Define a mapping for the property features
const propertyFeatures = [
  { label: "Rooms", icon: BiBed, key: "rooms" },
  { label: "Baths", icon: BiBath, key: "baths" },
  { label: "Square ft", icon: BiRuler, key: "squareFeet", unit: " Sq Ft" },
  { label: "Year Built", icon: BiBuildingHouse, key: "yearBuilt" },
  { label: "Property Type", icon: BiBuildingHouse, key: "propertyType" },
  { label: "Garage", icon: BiCar, key: "garage" },
];

export const PropertyCard = ({
  propertyName,
  address,
  imageUrl,
  propertyId,
  price,
  rooms,
  baths,
  squareFeet,
  yearBuilt,
  propertyType,
  garage,
}) => {
  const propertyDetails = {
    rooms,
    baths,
    squareFeet,
    yearBuilt,
    propertyType,
    garage,
  };

  return (
    <div className="flex flex-col gap-2.5 w-full bg-white">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h5 className={`${styles.heading5}`}>{propertyName}</h5>
          <p className={`${styles.inputText} flex items-center`}>
            <BiMap className="mr-1" /> {address}
          </p>
        </div>
        <button className="border-gray-600 p-2 border-[1px] rounded-lg shadow-sm hover:bg-gray-200">
          <BiShareAlt className="text-gray-800" size={18} />
        </button>
      </div>

      {/* Property Image */}
      <div className="w-full">
        <Image
          src={imageUrl}
          alt="Property"
          className="object-cover"
          width={500}
          height={192}
        />
      </div>

      {/* Property ID & Price */}
      <div>
        <span className={`${styles.inputText} text-gray-800`}>
          Property ID: {propertyId}
        </span>
        <h3 className={`${styles.heading4}`}>
          <span className="text-dark-slate-blue">$</span>{" "}
          {price?.toLocaleString()}
        </h3>
      </div>

      {/* Fundamentals */}
      <div className="">
        <h3 className={`${styles.heading6} pb-4`}>Fundamentals</h3>
        <div className="grid grid-cols-3 gap-4">
          {propertyFeatures.map(({ label, icon: Icon, key, unit = "" }) => (
            <div key={key} className="flex items-center space-x-2">
              <div className="bg-dark-slate-blue-100 p-2 rounded-lg">
                <Icon className="text-cool" size={18} />
              </div>
              <div className="flex flex-col gap-2">
                <p className={`${styles.inputText} text-gray-500`}>{label}</p>
                <p className={`${styles.labelText} text-gray-800`}>
                  {propertyDetails[key]}
                  {unit}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
