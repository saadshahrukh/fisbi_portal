"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  AiFillAppstore,
  AiOutlineFileDone,
  AiFillSetting,
} from "react-icons/ai";
import { GoHeartFill } from "react-icons/go";
import {
  HiUsers,
  HiBuildingOffice2,
  HiMiniClipboardDocumentCheck,
} from "react-icons/hi2";
import { FaFileSignature } from "react-icons/fa";
import { GiHamburgerMenu } from "react-icons/gi";
import {
  MdExpandMore,
  MdExpandLess,
  MdSearch,
  MdOutlineLogout,
} from "react-icons/md";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useRedirect } from "@/app/lib/utils/Redirect";
import { decryptData } from "@/app/lib/services/crypto";
//const userRole = localStorage.getItem("role");
// Inside the Sidebar component, after you have access to `role`
const getUserSubItems = (role) => {
  const allSubItems = [
    { label: "Super Admins", href: "/users/admin" },
    { label: "Concierges", href: "/users/concierge" },
    { label: "Buyers", href: "/users/buyer" },
    { label: "Sellers", href: "/users/seller" },
    { label: "Agents", href: "/users/agent" },
    { label: "Brokers", href: "/users/broker" },
    {label: "Agent"  , href: "/users/agent"},
    { label: "Preferred Vendors", href: "/users/vendor" },
  ];

  // Only show Super Admins if role is admin
  if (role !== "admin") {
    return allSubItems.filter((item) => item.label !== "Super Admins");
  }

  return allSubItems;
};
const userSubItems = getUserSubItems(decryptData(localStorage.getItem("role")));

const menus = {
  concierge: [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <AiFillAppstore size={20} />,
      href: "/users/concierge/dashboard",
    },
    {
      key: "user",
      label: "Users",
      icon: <HiUsers size={20} />,
      subItems: getUserSubItems("concierge"),
    },
    {
      key: "property_listings",
      label: "Property Listings",
      icon: <HiBuildingOffice2 size={20} />,
      href: "/property-listings-view",
    },
    {
      key: "visit_request",
      label: "Visit Request",
      icon: <AiOutlineFileDone size={20} />,
      href: "/visit-requests-view",
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
  ],
  buyer: [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <AiFillAppstore size={20} />,
      href: "users/buyer/dashboard",
    },
    {
      key: "search",
      label: "Search",
      icon: <MdSearch size={20} />,
    },
    {
      key: "saved-properties",
      label: "Properties",
      icon: <GoHeartFill size={20} />,
      href: "/buyer/properties",
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
  ],
  admin: [
    {
      key: "user",
      label: "Users",
      icon: <HiUsers size={20} />,
      subItems: getUserSubItems("admin"),
    },
    {
      key: "property_listings",
      label: "Property Listings",
      icon: <HiBuildingOffice2 size={20} />,
      href: "/property-listings-view",
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
    {
      key: "task",
      label: "Task",
      icon: <HiMiniClipboardDocumentCheck size={20} />,
      subItems: [{ label: "Visit Request", href: "/visit-requests-view" }],
    },
  ],
  agent: [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <AiFillAppstore size={20} />,
      href : "/users/agent/dashboard" 
    },
    {
      key: "visit_request",
      label: "Visit Request",
      icon: <AiOutlineFileDone size={20} />,
      href: "/visit-requests-view",
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
  ],
  seller: [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <AiFillAppstore size={20} />,
    },
    {
      key: "my_listings",
      label: "My Listings",
      icon: <HiBuildingOffice2 size={20} />,
    },
    {
      key: "search",
      label: "Search",
      icon: <MdSearch size={20} />,
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
  ],
  broker: [
    {
      key: "property_listings",
      label: "Property Listings",
      icon: <HiBuildingOffice2 size={20} />,
      href: "/property-listings-view",
    },
    {
      key: "my_deals",
      label: "My Deals",
      icon: <FaFileSignature size={20} />,
      href: "/my-deals",
    },
  ],
   vendor: [
    {
      key: "dashboard",
      label: "Dashboard",
      icon: <AiFillAppstore size={20} />,
      href: "/users/vendor/dashboard",
    },
    {
      key : "assignedBuyers",
      label : "Assigned Buyers",
      icon : <HiUsers size={20} />,
      href: "/assigned-buyer",

    }
   
  ],
};

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [role, setRole] = useState(null);
  const [activeItem, setActiveItem] = useState(null);
  const [activeSubItem, setActiveSubItem] = useState(null);
  const pathname = usePathname();
  const router = useRouter();

  const toggleCollapse = () => setIsCollapsed(!isCollapsed);

  useEffect(() => {
    if (menus[role]) {
      let foundItem = null;
      let foundSubItem = null;

      menus[role].forEach((item) => {
        if (item.href && pathname === item.href) {
          foundItem = item.key;
        }
        if (item.subItems) {
          item.subItems.forEach((subItem) => {
            if (pathname === subItem.href) {
              foundItem = item.key;
              foundSubItem = subItem.label;
            }
          });
        }
      });

      setActiveItem(foundItem);
      setActiveSubItem(foundSubItem);
      setActiveDropdown(foundSubItem ? foundItem : null);
    }
  }, [pathname, role]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedRole = decryptData(localStorage.getItem("role"));
      setRole(storedRole);
    }
  }, []);

  const handleItemClick = (key) => {
    setActiveItem(key);
    const selectedItem = menus[role].find((item) => item.key === key);
    if (!selectedItem?.subItems) {
      setActiveDropdown(null);
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedRole = decryptData(localStorage.getItem("role"));
      setRole(storedRole);
    }
  }, []);

  const toggleDropdown = (key) => {
    setActiveDropdown((prev) => (prev === key ? null : key));
  };

  const redirectToHome = useRedirect();

  const handleHome = () => {
    if (role) {
      redirectToHome(role);
    } else {
      console.error("Role is not defined.");
    }
  };

  const handleLogout = () => {
    if (typeof window !== "undefined") {
      localStorage.clear();
      window.location.href = "/login";
    }
  };

  const menuItems = [
    {
      label: "Settings",
      icon: <AiFillSetting size={20} />,
      href: "/settings",
    },
    {
      label: "Logout",
      icon: <MdOutlineLogout size={20} />,
      href: "#",
      onClick: handleLogout,
    },
  ];

  const sidebarItems = menus[role] || [];

  return (
    <div
      className={`flex flex-col justify-between h-screen bg-white rounded-r-2xl py-2.5 px-5 !sticky top-0
                  ${isCollapsed ? "w-auto" : "min-w-[18%]"
        } transition-all duration-300`}
    >
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between p-4">
          {!isCollapsed && (
            <Image
              src="/images/fsbi_100x100.png"
              alt="Logo"
              width={48}
              height={48}
              onClick={handleHome}
              className="cursor-pointer"
            />
          )}
          <button onClick={toggleCollapse} className="focus:outline-none">
            <GiHamburgerMenu size={18} />
          </button>
        </div>

        <nav className="flex flex-col gap-4">
          {sidebarItems.map((item) => (
            <div key={item.key} className="flex flex-col">
              {/* Main menu item */}
              {item.subItems ? (
                <div
                  className={`flex justify-between w-auto px-4 py-2 items-center rounded-lg text-[16px] font-poppins cursor-pointer
                  ${activeItem === item.key
                      ? "bg-dark-slate-blue text-white"
                      : "text-gray-800"
                    }
                  hover:bg-dark-slate-blue hover:text-white ${activeDropdown === item.key ? "active" : ""
                    }`}
                  onClick={() => {
                    handleItemClick(item.key);
                    toggleDropdown(item.key);
                  }}
                >
                  <div className="flex items-center gap-4">
                    {item.icon}
                    {!isCollapsed && <span>{item.label}</span>}
                  </div>
                  {!isCollapsed &&
                    (activeDropdown === item.key ? (
                      <MdExpandLess size={18} />
                    ) : (
                      <MdExpandMore size={18} />
                    ))}
                </div>
              ) : (
                <Link href={item.href || "#"} passHref>
                  <div
                    className={`flex justify-between w-auto px-4 py-2 items-center rounded-lg text-[16px] font-poppins cursor-pointer
                    ${activeItem === item.key
                        ? "bg-dark-slate-blue text-white"
                        : "text-gray-800"
                      }
                    hover:bg-dark-slate-blue hover:text-white`}
                    onClick={() => handleItemClick(item.key)}
                  >
                    <div className="flex items-center gap-4">
                      {item.icon}
                      {!isCollapsed && <span>{item.label}</span>}
                    </div>
                  </div>
                </Link>
              )}
              {/* Render sub-items */}
              {item.subItems && activeDropdown === item.key && !isCollapsed && (
                <div
                  className={`flex flex-col ${item.subItems.length > 4
                    ? "max-h-[150px] overflow-y-scroll custom-scrollbar"
                    : "overflow-hidden"
                    }`}
                >
                  {item.subItems.map((subItem) => (
                    <Link key={subItem.label} href={subItem.href} passHref>
                      <span
                        className={`flex w-auto px-4 py-2 items-center border-l-2 ${activeSubItem === subItem.label
                          ? "border-dark-slate-blue text-dark-slate-blue border-l-4"
                          : "border-gray-800 text-gray"
                          } font-poppins text-[14px] cursor-pointer hover:border-dark-slate-blue hover:text-dark-slate-blue hover:border-l-4`}
                        onClick={() => setActiveSubItem(subItem.label)}
                      >
                        {subItem.label}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </div>

      <div className="flex flex-col gap-4 mt-auto">
        {menuItems.map((item, index) => (
          <Link key={index} href={item.href} passHref>
            <div
              className="flex gap-2.5 w-auto px-4 py-2 items-center rounded-lg text-[16px] text-gray font-poppins cursor-pointer hover:bg-dark-slate-blue hover:text-white"
              onClick={item.onClick}
            >
              {item.icon}
              {!isCollapsed && <span>{item.label}</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;
