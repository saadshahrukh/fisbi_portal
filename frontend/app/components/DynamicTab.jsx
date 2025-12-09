import React from "react";
import styles from "@/app/styles/styles";

const Tab = ({ name, isActive, onTabClick }) => {
  return (
    <div
      className={`${styles.buttonText} ${isActive ? "active" : ""} text-white cursor-pointer`}
      onClick={() => onTabClick(name)}
      style={{ textAlign: "center", padding: "10px 20px", margin: "0 15px" }}
    >
      {name}
      <div
        className="underline mt-2"
        style={{ borderBottom: isActive ? "2px solid white" : "none" }}
      ></div>
    </div>
  );
};

const DynamicTabs = ({ tabs, activeTab, onTabChange }) => {
  return (
    <div className="w-auto overflow-x-auto">
      <div className="bg-dark-slate-blue p-3 rounded-lg whitespace-nowrap flex">
        {tabs.map((tab) => (
          <div key={tab} className="flex justify-center">
            <Tab
              name={tab}
              isActive={tab === activeTab}
              onTabClick={onTabChange}
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export default DynamicTabs;
