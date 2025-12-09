import React from "react";
import { useState } from "react";
import { DynamicFields } from "@/app/components/DynamicComponents";
import styles from "@/app/styles/styles";

const Step3 = ({ userData: initialUserData, isEditable }) => {
  const [userData, setUserData] = useState({ ...initialUserData });

  const handleInputChange = (e) => {
    let updatedData = { ...userData };

    if (name === "url") {
      updatedData["url"] = value;
    } else {
      updatedData[name] = value;
    }

    setUserData(updatedData);
    onChange(updatedData);
  };

  const handleFieldsChange = (formattedData = []) => {
    const urls = formattedData
      .filter((entry) => entry?.name?.trim() && entry?.link?.trim())
      .map(({ name, link, _id }) => ({
        name: name.trim(),
        link: link.trim(),
        ...(!!_id && { _id }),
      }));

    const updated = {
      ...userData,
      url: urls,
    };

    setUserData(updated);
    onChange?.(updated);
  };

  const socialMediaOptions = [
    "Facebook",
    "LinkedIn",
    "Twitter",
    "Instagram",
    "YouTube",
    "Pinterest",
    "Snapchat",
    "TikTok",
  ];

  return (
    <div className="flex flex-col gap-5">
      <h5 className={`${styles.heading5} text-gray`}>Social Links</h5>

      <DynamicFields
        value={userData?.url || []}
        options={socialMediaOptions}
        labelField="Platform"
        valueField="Link"
        objectKey1="name"
        objectKey2="link"
        useDropdown={true}
        disabled={!isEditable}
        onFieldsChange={handleFieldsChange}
      />
    </div>
  );
};

export default Step3;
