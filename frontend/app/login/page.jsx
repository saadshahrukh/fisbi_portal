"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import styles from "@/app/styles/styles";
import { LoadingScreen } from "@/app/components/LoadingBar";
import { DynamicInput } from "@/app/components/DynamicComponents";
import { NotificationPopup } from "@/app/shared/components/Popups";
import { FaArrowLeftLong, FaEye, FaEyeSlash } from "react-icons/fa6";
import { encryptData, decryptData } from "@/app/lib/services/crypto";
import Service from "@/app/lib/services/api.services";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from '@/app/lib/utils/NotificationContext';

// *************REDUX*********** //
import { useDispatch } from "react-redux";
import { initializeSocket } from "@/app/redux/thunks/socketThunks";
// ***************************** //

const services = new Service();

const LoginPage = () => {
  const { showNotificationPopup } = useNotification();
  const dispatch = useDispatch();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchUserDetails = async () => {
      try {
        const authToken = localStorage.getItem("authToken");
        const encryptedRole = localStorage.getItem("role");
        console.log("Encrypted Role: ", encryptedRole);

        if (!authToken || !encryptedRole) {
          localStorage.clear();
          router.push("/login");
          return;
        }

        const role = decryptData(encryptedRole); // Decrypt role
        console.log("Decrypted Role: ", role);

        const userDetails = await services.get(
          `user/get-user-detail/${authToken}`
        );

        if (!userDetails.status) {
          localStorage.clear();
          router.push("/login");
          return;
        }

        const redirectPath =
          {
            admin: "/users/admin",
            concierge: "/users/concierge",
            buyer: "/users/buyer/dashboard",
            seller: "/users/seller/dashboard",
            agent: "/users/agent/dashboard",
            broker: "/users/broker/",
            vendor: "/users/vendor/dashboard",
          }[role] || "/default/page";

        router.push(redirectPath);
      } catch (error) {
        console.error("Error fetching user details:", error);
        localStorage.clear();
        router.push("/login");
      }
    };

    fetchUserDetails();
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validateForm = () => {
    const errors = {};
    if (!formData.email) errors.email = "Please enter your email.";
    else if (!isValidEmail(formData.email))
      errors.email = "Please enter a valid email address.";
    if (!formData.password) errors.password = "Please enter your password.";
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setIsLoading(true); // Show loader
      try {
        const { email, password } = formData;
        const response = await services.post("/user/login", {
          email,
          password,
        });

        if (response.status) {
          localStorage.setItem("authToken", response.token);
          localStorage.setItem("role", await encryptData(response.role));

          const userDetails = await services.get(
            `user/get-user-detail/${localStorage.getItem("authToken")}`
          );

          if (!userDetails.status) {
            router.push("/login");
            return;
          }

          dispatch(initializeSocket(userDetails.user._id));
          localStorage.setItem("username", `${userDetails.user.first_name} ${userDetails.user.last_name}`);
          localStorage.setItem("email", userDetails.user.email);
          localStorage.setItem("id", userDetails.user._id);
          localStorage.setItem("profile", userDetails.user.profile_img);


          showNotificationPopup(
            NotificationHelper.loginSuccess.title,
            NotificationHelper.loginSuccess.description,
            NotificationHelper.loginSuccess.color,
            NotificationHelper.loginSuccess.iconType
          );

          setTimeout(() => {
            const redirectPath = {
              admin: "/users/admin",
              concierge: "/users/concierge",
              buyer: "/users/buyer/dashboard",
              seller: "/users/seller/dashboard",
              agent: "/users/agent/dashboard",
              broker: "/users/broker/",
              vendor: "/users/vendor/dashboard",
            }[response.role] || "/default/page";

            router.push(redirectPath);
          }, 1000);
        } else {
          showNotificationPopup(
            NotificationHelper.loginFail.title,
            NotificationHelper.loginFail.description,
            NotificationHelper.loginFail.color,
            NotificationHelper.loginFail.iconType
          );
        }
      } catch (error) {
        showNotificationPopup(
          NotificationHelper.loginError.title,
          error.message || NotificationHelper.loginError.description,
          NotificationHelper.loginError.color,
          NotificationHelper.loginError.iconType
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (

    <>
      {isLoading && (
        <div className="fixed inset-0 z-50 bg-white bg-opacity-80 flex items-center justify-center">
          <LoadingScreen text="logging In ..." />
        </div>
      )}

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
        <div className="w-full md:w-1/2 flex flex-col justify-center px-5 md:px-[90px] gap-5">
          <Link
            href="/login"
            className={`${styles.buttonText} flex items-center gap-2.5 text-gray`}
          >
            <FaArrowLeftLong color="darkslateblue" size={18} /> Back
          </Link>
          <div className="flex flex-col gap-10">
            <h2 className={`${styles.heading2} text-dark-slate-blue`}>
              Hello, <br />
              Welcome to FSBi!
            </h2>
            <div className="relative flex flex-col w-full gap-2.5">
              <DynamicInput
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="Email Address"
                error={errors.email}
                width="w-full"
              />
              <DynamicInput
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="Password"
                error={errors.password}
                icon={
                  <span
                    className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-gray"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                }
                width="w-full"
              />
              <div className="flex flex-col gap-5 mt-5">
                <div className="flex justify-between items-center">
                  <label
                    className={`flex items-center text-gray ${styles.labelText}`}
                  >
                    <input type="checkbox" className="custom-checkbox" />
                    Remember me
                  </label>
                  <Link
                    href="/reset-password"
                    className={`${styles.labelText} hover:text-dark-slate-blue`}
                  >
                    Forgot password?
                  </Link>
                </div>

                <button
                  onClick={handleSubmit}
                  className={`${styles.buttonLg} ${styles.buttonText}`}
                >
                  Login
                </button>
              </div>
            </div>
            <p className={`${styles.labelText} text-gray`}>
              New to our platform?&nbsp;
              <Link
                href="/start/buying"
                className={`${styles.labelText} hover:text-dark-slate-blue`}
              >
                Create an Account as a Buyer
              </Link>
              <span>&nbsp;or&nbsp;</span>
              <Link
                href="/join-as/seller"
                className={`${styles.labelText} hover:text-dark-slate-blue`}
              >
                Register as a Seller
              </Link>
            </p>
          </div>
        </div>
      </main>
    </>
  );
};


export default LoginPage;
