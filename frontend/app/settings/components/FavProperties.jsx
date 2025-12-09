"use client";
import { useState } from "react";
import { FaHeart } from "react-icons/fa";

const FavProperties = ({ onNavigate }) => {
  const settingsOptions = [
    {
      id: "112",
      title: "Property Name",
      description:
        "Property Location or Address",
    },
    {
      id: "113",
      title: "Property Name",
      description:
        "Property Location or Address",
    },
    {
        id: "114",
        title: "Property Name",
        description:
          "Property Location or Address",
      },
  ];



  return (
    <div className="p-4">
      <div className="divide-y  overflow-hidden ">
        {settingsOptions.map((option) => (
          <button
            key={option.id}
            onClick={() =>
              option.id === "deactivate"
                ? setShowAlertPopup(true)
                : onNavigate(option)
            }
            className="w-full text-left px-6 py-4 hover:bg-gray-50 group relative"
          >
            <div className="flex justify-between items-center">
              <div>
                <div className="font-semibold text-lg text-gray-800">
                  {option.title}
                </div>
                <div className="text-sm text-gray-500 mt-1">
                  {option.description}
                </div>
              </div>
              {option.id !== "deactivate" && (
                <FaHeart 
                  size={24}
                  className="text-dark-slate-blue-900"
                />
              )}
            </div>
          </button>
        ))}
      </div>

    
    </div>
  );
};

export default FavProperties;
