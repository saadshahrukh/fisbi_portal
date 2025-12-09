import React, { useState, useEffect } from "react";
import { DynamicFields } from "@/app/components/DynamicComponents";

const SocialLinks = ({
  userData: initialUserData,
  onChange,
  formErrors,
  isEditable,
}) => {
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

  const [userData, setUserData] = useState(initialUserData);

  useEffect(() => {
    setUserData(initialUserData || {});
  }, [initialUserData]);

  const handleFieldsChange = (formattedData) => {
    const urls = formattedData
      .map(({ name, link }) => ({
        name: name || "",
        link: link || "",
      }))
      .filter(entry => entry.name && entry.link);

    const updatedData = {
      ...userData,
      url: urls,
    };

    setUserData(updatedData);

    if (onChange) {
      onChange(updatedData);
    }
  };


  return (
    <div className="flex flex-col p-7 gap-5">
      <DynamicFields
        value={userData?.url || []}
        name="url"
        disabled={!isEditable}
        options={socialMediaOptions}
        onFieldsChange={handleFieldsChange}
      />
    </div>
  );
};

export default SocialLinks;