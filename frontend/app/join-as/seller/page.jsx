"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import styles from "@/app/styles/styles";
import { NotificationPopup } from "../../shared/components/Popups";
import { DynamicInput } from "@/app/components/DynamicComponents";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useRouter } from "next/navigation";
import Service from "@/app/lib/services/api.services";

const service = new Service();

const formatPhoneNumberToNumber = (phoneNumberText) => {
  if (!phoneNumberText) return "";
  const cleaned = phoneNumberText.replace(/\D/g, "");
  return cleaned;
};

const formatPhoneNumberForDisplay = (phoneNumberText) => {
  const cleaned = phoneNumberText.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `+1 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(
      6
    )}`;
  }
  return phoneNumberText;
};

export default function SignUpPage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({});
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({});

  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form fields
    const validationErrors = {};
    if (!firstName) {
      validationErrors.firstName = "First name is required";
    }
    if (!lastName) {
      validationErrors.lastName = "Last name is required";
    }

    if (!email) {
      validationErrors.email = "Email is required";
    } else if (!isValidEmail(email)) {
      validationErrors.email = "Invalid email format";
    }

    if (!phone) {
      validationErrors.phone = "Phone number is required";
    } else if (!isValidPhoneNumber(phone)) {
      validationErrors.phone = "Invalid phone number format";
    }

    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      try {
        const formattedPhone = formatPhoneNumberToNumber(phone);
        const response = await service.post("user/seller-signup", {
          firstName,
          lastName,
          email,
          phoneNumber: formattedPhone,
        });

        if (response.status) {
          // Display success message
          setNotificationData({
            title: "Signup Successful",
            description: response.message,
            color: "border-green-400",
            iconType: "success",
          });

          // Redirect after showing notification for 3 seconds
          setShowNotification(true);
          setTimeout(() => {
            setShowNotification(false);
            router.push("/login");
          }, 3000);
        } else {
          // Display error message
          setNotificationData({
            title: "Signup Failed",
            description: response.message,
            color: "border-red-400",
            iconType: "danger",
          });
          setShowNotification(true);
          setTimeout(() => {
            setShowNotification(false);
          }, 3000);
        }
      } catch (error) {
        console.error("Error occurred while signing up:", error);
        setNotificationData({
          title: "Signup Failed",
          description: error?.message,
          color: "border-red-400",
          iconType: "danger",
        });
        setShowNotification(true);
        setTimeout(() => {
          setShowNotification(false);
        }, 3000);
      }
    }
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
  };

  const isValidEmail = (email) => {
    // Basic email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhoneNumber = (phone) => /^\+?1?\d{10}$/.test(phone);

  return (
    <main className="flex flex-col md:flex-row items-center py-5 px-5 h-screen">
      <div className="w-full md:w-1/2 h-1/2 md:h-full relative mb-5 md:mb-0">
        <Image
          src="/images/login-image.webp"
          alt="Login Image"
          layout="fill"
          objectFit="cover"
          className="rounded-md"
          style={{ borderRadius: "10px" }}
        />
      </div>

      <div className="w-full md:w-1/2 flex flex-col justify-center px-5 md:px-[90px] gap-[30px]">
        <Link
          href="/login"
          className={`${styles.buttonText} flex flex-row items-center gap-2.5 text-gray`}
        >
          <FaArrowLeftLong color="darkslateblue" size={18} /> Back
        </Link>

        <div className="flex flex-col gap-10">
          <h2 className={`${styles.heading2} text-dark-slate-blue`}>
            Create Your Account
          </h2>

          <div className="flex flex-col w-full gap-5">
            <DynamicInput
              type="text"
              name="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              error={errors.firstName}
              width="w-full"
              placeholder="First Name"
            />

            <DynamicInput
              type="text"
              name="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              error={errors.lastName}
              width="w-full"
              placeholder="Last Name"
            />

            <DynamicInput
              type="email"
              name="email"
              value={email}
              onChange={handleEmailChange}
              error={errors.email}
              width="w-full"
              placeholder="Email Address"
            />

            <DynamicInput
              type="text"
              name="phone"
              value={formatPhoneNumberForDisplay(phone)}
              onChange={(e) => setPhone(e.target.value)}
              error={errors.phone}
              width="w-full"
              placeholder="Phone Number"
              onBlur={() => {
                if (phone && !isValidPhoneNumber(phone)) {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    phone: "Invalid phone number format",
                  }));
                } else {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    phone: "",
                  }));
                }
              }}
            />

            <button
              onClick={handleSubmit}
              className={`${styles.buttonLg} ${styles.buttonText}`}
            >
              Submit
            </button>

            {showNotification && (
              <NotificationPopup
                title={notificationData.title}
                description={notificationData.description}
                color={notificationData.color}
                iconType={notificationData.iconType}
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
