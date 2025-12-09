"use client"

import Link from "next/link";
import React, { useState, useRef, useEffect } from "react";
import {
  MdOutlineQuestionMark,
  MdClose,
  MdDangerous,
  MdWarning,
  MdCheckCircle,
  MdOutlineNotifications,
  MdOutlineBrightness1,
} from "react-icons/md";
import { useSelector } from "react-redux";
import styles from "@/app/styles/styles";
import { AiOutlinePlus } from "react-icons/ai";

export const DialogBox = ({
  iconSize = 24,
  content,
  minWidth = "250px",
  maxWidth = "90%",
}) => {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <button className="bg-titan-white text-gray p-1 rounded-full">
        <MdOutlineQuestionMark size={iconSize} />
      </button>
      {isVisible && (
        <div
          className={`absolute left-full top-0 ml-2 bg-gray-50 p-2 shadow-lg z-10`}
          style={{ minWidth, maxWidth }}
        >
          <p className={`${styles.inputTextSm} text-gray`}>{content}</p>
        </div>
      )}
    </div>
  );
};

export const NotificationPopup = ({
  title,
  description,
  color,
  onClose,
  iconType,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const iconMapping = {
    danger: <MdDangerous size={34} className="text-red-400" />,
    warning: <MdWarning size={34} className="text-yellow-400" />,
    success: <MdCheckCircle size={34} className="text-green-400" />,
  };

  return (
    isOpen && (
      <div
        className={`flex flex-col w-1/4 md:w-1/3 notification-popup fixed bottom-7 right-5 bg-white justify-end rounded-lg overflow-hidden border-t-8 shadow-md p-4 ${color} animate__animated animate__fadeIn`}
      >
        <button
          onClick={() => {
            setIsOpen(false);
            if (onClose) onClose();
          }}
          className="ml-auto focus:outline-none"
        >
          <MdClose size={20} className="text-gray-500" />
        </button>
        <div className="flex items-start gap-3">
          {iconMapping[iconType]}
          <div className="flex flex-col gap-2">
            <div className={`${styles.heading6} text-gray`}>{title}</div>
            <div className={`${styles.inputText} text-gray`}>{description}</div>
          </div>
        </div>
      </div>
    )
  );
};

export const NotificationDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const notifications = useSelector(
    (state) => state.socket.notifications || []
  );

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`${styles.iconButton} rounded-full text-gray bg-white hover:text-white hover:bg-dark-slate-blue`}
      >
        <MdOutlineNotifications size={24} />
      </button>
      {isOpen && (
        <div className="absolute left-0 mt-3 w-80 bg-white rounded-lg shadow-lg z-[9999]">
          <div className="p-4">
            <h3 className={`${styles.paragraph} text-gray`}>Notification</h3>
            <h4 className={`${styles.buttonText} text-dark-slate-blue mt-2`}>
              Recent Activity
            </h4>
            <hr className="border-t border-dark-slate-blue my-2" />
            {notifications.length > 0 ? (
              notifications.map((notification, index) => (
                <div key={index} className="mb-2">
                  <p className={`${styles.inputText} text-gray`}>
                    {notification.message}
                  </p>
                  <p className={`${styles.inputText} text-gray`}>
                    {notification.timeAgo}
                  </p>
                </div>
              ))
            ) : (
              <p className={`${styles.inputText} text-gray`}>
                No new notifications
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export const DropdownIcon = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const toggleDropdown = () => {
    setIsDropdownOpen((prev) => !prev);
    console.log(`Dropdown is now ${isDropdownOpen ? "closed" : "open"}`);
  };

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsDropdownOpen(false);
      console.log("Clicked outside, dropdown closed");
    }
  };

  useEffect(() => {
    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isDropdownOpen]);

  return (
    <div className="flex items-center space-x-4 relative">
      <button
        id="dropdownButton"
        className={`${styles.iconButton} rounded-full ${isDropdownOpen
          ? "text-white bg-dark-slate-blue"
          : "text-gray bg-white"
          } hover:text-white hover:bg-dark-slate-blue`}
        onClick={toggleDropdown}
      >
        {isDropdownOpen ? (
          <MdOutlineBrightness1 size={24} />
        ) : (
          <AiOutlinePlus size={24} />
        )}
      </button>
      {isDropdownOpen && (
        <div
          id="dropdownMenu"
          ref={dropdownRef}
          className="absolute left-1/2 transform -translate-x-1/2 top-10 mt-2 w-72 bg-white rounded-lg shadow-lg z-50"
        >
          <ul className="py-2">
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}

            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/concierge/profile?id=new" >
                  Create new Concierge
                </Link>
              </span>
            </li>
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}
            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/vendor/profile?id=new">
                  Create new Preferred Vendor
                </Link>
              </span>
            </li>
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}
            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/agent/profile?id=new">
                  Create new Agent
                </Link>
              </span>
            </li>
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}

            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/buyer/profile?id=new" >
                  Create new Buyer
                </Link>
              </span>
            </li>
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}
            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/seller/profile?id=new" >
                  Create new Seller
                </Link>
              </span>
            </li>
            <li
              className={`${styles.inputText} flex flex-row items-center gap-2 px-4 py-2 hover:bg-dark-slate-blue-200 cursor-pointer`}
            >
              <AiOutlinePlus size={14} color="darkslateblue" />{" "}
              <span className={`${styles.inputText} text-gray`}>
                <Link href="/users/broker/profile?id=new">
                  Create new Broker
                </Link>
              </span>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
};