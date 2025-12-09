import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "@/app/styles/styles";
import Button from "@/app/components/Button";
import { FaBars, FaTimes, FaAngleDown } from "react-icons/fa";

const Header = () => {
  // State to manage mobile menu visibility
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // State to manage tools dropdown visibility
  const [isToolsMenuOpen, setIsToolsMenuOpen] = useState(false);
  // State to manage screen width
  const [isDesktop, setIsDesktop] = useState(false);

  // Array of navigation links
  const navLinks = [
    { href: "#", label: "Lorem" },
    { href: "#", label: "Lorem" },
    { href: "#", label: "Lorem" },
    { href: "#", label: "Lorem" },
    { href: "#", label: "Lorem" },
  ];

  // Toggle function for mobile menu
  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Toggle function for tools dropdown
  const toggleToolsMenu = () => {
    setIsToolsMenuOpen(!isToolsMenuOpen);
  };

  // Function to handle screen resizing
  const handleResize = () => {
    setIsDesktop(window.innerWidth >= 1024);
  };

  // Effect to add event listener on mount and cleanup on unmount
  useEffect(() => {
    handleResize(); // Set initial state
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <header className="bg-white shadow-md">
      <div
        className={`${styles.boxWidth} container mx-auto flex items-center justify-between py-5 px-3`}
      >
        {/* Logo and site name */}
        <div className="flex items-center gap-2.5">
          <Image
            src="/fsbi_100x100.png"
            alt="ForSaleByInvestor Logo"
            width={48}
            height={48}
          />
          <span className={`${styles.heading3} text-gray`}>
            ForSaleByInvestor
          </span>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center space-x-6">
          {/* Tools dropdown menu */}
          <div className="relative group">
            <button
              className={`${styles.buttonText} text-gray hover:text-dark-slate-blue flex items-center`}
              onClick={toggleToolsMenu}
            >
              Useful Tools
              <FaAngleDown className="ml-2 w-4 h-4" />
            </button>
            {/* Dropdown Menu */}
            {isToolsMenuOpen && (
              <div className="absolute left-0 mt-2 w-48 bg-white border border-gray-200 rounded-md shadow-lg">
                <a
                  href="#"
                  className={`${styles.buttonText} block px-4 py-2 text-gray hover:text-dark-slate-blue`}
                >
                  Tool 1
                </a>
                <a
                  href="#"
                  className={`${styles.buttonText} block px-4 py-2 text-gray hover:text-dark-slate-blue`}
                >
                  Tool 2
                </a>
                <a
                  href="#"
                  className={`${styles.buttonText} block px-4 py-2 text-gray hover:text-dark-slate-blue`}
                >
                  Tool 3
                </a>
              </div>
            )}
          </div>

          <Button
            obj={{
              to: "#",
              text: "Lorem",
              class: `${styles.buttonText} text-gray hover:text-dark-slate-blue`,
            }}
          />

          {/* Buttons */}
          <div className="hidden lg:flex gap-2.5">
            <Button
              obj={{
                to: "#",
                text: "Add Property",
                class: `${styles.buttonText} ${styles.buttonFit}`,
              }}
            />
            <Button
              obj={{
                to: "#",
                text: "Seller Login →",
                class: `${styles.buttonText} ${styles.buttonOutline}`,
              }}
            />
          </div>
        </nav>

        {/* Mobile Navigation (Hamburger Menu) */}
        <div className="lg:hidden flex items-center">
          <button
            className="text-gray hover:text-dark-slate-blue focus:outline-none"
            onClick={toggleMenu}
          >
            {isMenuOpen ? (
              <FaTimes className="w-6 h-6" />
            ) : (
              <FaBars className="w-6 h-6" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden bg-gray-100 py-4">
          <div className="container mx-auto">
            {navLinks.map((link, index) => (
              <Link
                key={index}
                href={link.href}
                passHref
                className={`${styles.buttonText} block px-4 py-2 text-gray hover:bg-gray-200`}
              >
                {link.label}
              </Link>
            ))}
            <div className="flex flex-col items-start">
              <Button
                obj={{
                  to: "#",
                  text: "Add Property",
                  class: `${styles.buttonText} block px-4 py-2 text-gray hover:text-dark-slate-blue`,
                }}
              />
              <Button
                obj={{
                  to: "#",
                  text: "Seller Login →",
                  class: `${styles.buttonText} block px-4 py-2 text-gray hover:text-dark-slate-blue`,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Additional Desktop Navigation Links */}
      {isDesktop && (
        <div className="bg-dark-slate-blue py-4">
          <div className="w-full flex justify-center">
            <div
              className={`${styles.boxWidth} flex justify-around items-center text-center`}
            >
              {navLinks.map((link, index) => (
                <Link
                  key={index}
                  href={link.href}
                  passHref
                  className={`${styles.buttonText} text-white hover:text-golden`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
