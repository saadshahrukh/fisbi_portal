"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import styles from "@/app/styles/styles";
import { DynamicInput } from "@/app/components/DynamicComponents";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { FaArrowLeftLong } from "react-icons/fa6";
import { MdKey } from "react-icons/md";
import { NotificationPopup } from "@/app/shared/components/Popups";
import Service from "@/app/lib/services/api.services";
import { useRouter } from "next/navigation.js";

const services = new Service();

export default function RecoveryPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState({
    newPassword: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);
  const [countdown, setCountdown] = useState(90);
  const [isCountdownActive, setIsCountdownActive] = useState(false);
  const [token, setToken] = useState(null);

  useEffect(() => {
    if (isCountdownActive && countdown > 0) {
      const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown, isCountdownActive]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const togglePasswordVisibility = (field) => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const validateStep = () => {
    const errors = {};

    if (step === 1) {
      if (!formData.email) errors.email = "Email is required.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
        errors.email = "Invalid email format.";
    } else if (step === 2) {
      if (!formData.otp) errors.otp = "OTP is required.";
      else if (formData.otp.length !== 4) errors.otp = "OTP must be 4 digits.";
    } else if (step === 3) {
      if (!formData.newPassword) errors.newPassword = "Password is required.";
      else if (
        !/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*()_+]).{8,}$/.test(
          formData.newPassword
        )
      )
        errors.newPassword = "Password must meet complexity requirements.";

      if (!formData.confirmPassword)
        errors.confirmPassword = "Please confirm your password.";
      else if (formData.newPassword !== formData.confirmPassword)
        errors.confirmPassword = "Passwords do not match.";
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateStep();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    setLoading(true);

    try {
      if (step === 1) {
        const response = await services.post("user/reset-password", {
          email: formData.email,
        });
        if (response.status) {
          setToken(response.token);
          setStep(2);
          setCountdown(90);
          setIsCountdownActive(true);
          showNotification(
            "OTP Sent",
            "Check your email for the OTP.",
            "success"
          );
        } else {
          showNotification(
            "Error",
            response.message || "Failed to send OTP.",
            "danger"
          );
        }
      } else if (step === 2) {
        const response = await services.post("user/verify-otp", {
          email: formData.email,
          otp: formData.otp,
          token,
        });
        if (response.status) {
          setStep(3);
          showNotification(
            "OTP Verified",
            "You may now reset your password.",
            "success"
          );
        } else {
          showNotification(
            "Error",
            response.message || "Invalid OTP.",
            "danger"
          );
        }
      } else if (step === 3) {
        const response = await services.post("user/update-password", {
          token,
          password: formData.newPassword,
        });
        if (response.status) {
          showNotification(
            "Success",
            "Your password has been reset.",
            "success"
          );
          setTimeout(() => {
            router.push("/login");
          }, 3000);
        } else {
          showNotification(
            "Error",
            response.message || "Failed to reset password.",
            "danger"
          );
        }
      }
    } catch (error) {
      showNotification(
        "Error",
        error.message || "An unexpected error occurred.",
        "danger"
      );
    } finally {
      setLoading(false);
    }
  };

  const showNotification = (title, description, type) => {
    setNotification({
      title,
      description,
      color: type === "success" ? "border-green-400" : "border-red-400",
      iconType: type,
    });
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <main className="flex flex-col md:flex-row items-center py-5 px-5 h-screen">
      <div className="w-full md:w-1/2 h-1/2 md:h-full relative mb-5 md:mb-0">
        <Image
          src="/images/login-image.webp"
          alt="Login Image"
          layout="fill"
          objectFit="cover"
          className="rounded-md"
        />
      </div>

      <div className="w-full md:w-1/2 flex flex-col justify-center px-5 md:px-[90px] gap-[30px]">
        <Link
          href="/login"
          className={`${styles.buttonText} flex items-center gap-2.5 text-gray`}
        >
          <FaArrowLeftLong color="darkslateblue" size={18} /> Back
        </Link>

        <h2 className={`${styles.heading2} text-dark-slate-blue`}>
          {step === 1
            ? "Forget Password"
            : step === 2
            ? "Verify It's You"
            : "Set a New Password"}
        </h2>

        <form onSubmit={handleSubmit} className="flex flex-col w-full gap-5">
          {step === 1 && (
            <DynamicInput
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Email Address"
              error={errors.email}
            />
          )}

          {step === 2 && (
            <DynamicInput
              type="number"
              name="otp"
              value={formData.otp}
              onChange={handleChange}
              leftIcon={<MdKey />}
              placeholder="Enter 4 Digit OTP"
              error={errors.otp}
            />
          )}

          {step === 3 && (
            <>
              <DynamicInput
                type={showPassword.newPassword ? "text" : "password"}
                name="newPassword"
                value={formData.newPassword}
                onChange={handleChange}
                placeholder="New Password"
                error={errors.newPassword}
                icon={
                  <span
                    className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-gray"
                    onClick={() => togglePasswordVisibility("newPassword")}
                  >
                    {showPassword.newPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                }
              />

              <DynamicInput
                type={showPassword.confirmPassword ? "text" : "password"}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Confirm New Password"
                error={errors.confirmPassword}
                icon={
                  <span
                    className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-gray"
                    onClick={() => togglePasswordVisibility("confirmPassword")}
                  >
                    {showPassword.confirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                }
              />
            </>
          )}

          {step === 2 && countdown > 0 && (
            <p className={`text-gray ${styles.inputText}`}>
              Code sent to your email. Expires in {countdown} seconds.
            </p>
          )}

          {step === 2 && countdown === 0 && (
            <button
              type="button"
              onClick={() => setCountdown(90)}
              className={`${styles.buttonText} text-gray hover:text-dark-slate-blue`}
            >
              Resend Code
            </button>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`${styles.buttonLg} ${styles.buttonText} ${
              loading ? "opacity-50" : ""
            }`}
          >
            {loading
              ? "Processing..."
              : step === 1
              ? "Send Code"
              : step === 2
              ? "Verify"
              : "Reset Password"}
          </button>
        </form>

        {notification && (
          <NotificationPopup
            title={notification.title}
            description={notification.description}
            color={notification.color}
            onClose={() => setNotification(null)}
            iconType={notification.iconType}
          />
        )}
      </div>
    </main>
  );
}
