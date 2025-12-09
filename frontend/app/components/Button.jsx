"use client";

import React from "react";
import Link from "next/link";

const Button = ({ obj }) => {
  const handleButtonClick = () => {
    // Optional smooth scroll to top logic can go here
  };

  const renderContent = () => {
    if (obj.to) {
      return (
        <Link href={obj.to} legacyBehavior>
          {obj.text}
        </Link>
      );
    }
    if (obj.tel) {
      return <a href={`tel:${obj.tel}`}>{obj.text}</a>;
    }
    return <span>{obj.text}</span>;
  };

  return (
    <button
      type={obj.type || "button"}
      className={obj.class}
      onClick={handleButtonClick}
    >
      {renderContent()}
    </button>
  );
};

export default Button;
