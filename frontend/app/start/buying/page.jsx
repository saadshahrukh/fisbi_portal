"use client";
import { useState } from "react";
import MultiStepForm from "./components/MultiStepform";
import styles from "@/app/styles/styles";
import Link from "next/link";
import Image from "next/image";
import { NotificationPopup } from "../../shared/components/Popups";
import { FaArrowLeftLong } from "react-icons/fa6";


const Home = () => {
   const [showNotification, setShowNotification] = useState(false);
  return (
    <main className="flex flex-col md:flex-row items-center py-5 px-5 h-screen w-full min-h-screen">
      <div className="w-full md:w-1/2 h-1/2 md:h-full items-stretch relative mb-5 md:mb-0 overflow-hidden">
        <Image
          src="/images/login-image.webp"
          alt="Login Image"
          layout="fill"
          objectFit="cover"
          className="rounded-md"
          style={{ borderRadius: "10px" }}
        />
      </div>

      <div className="w-full md:w-1/2 flex flex-col justify-center   gap-[30px]">
        <Link
          href="/login"
          className={`${styles.buttonText} flex flex-row items-center  px-[50px] gap-2.5 text-gray z-1000`}
        >
          <FaArrowLeftLong color="darkslateblue" size={18} /> Back
        </Link>

        <div className="flex flex-col gap-10">
          <div className="flex flex-col w-full gap-5">
          <h2 className={`${styles.heading2} text-left px-[50px] text-dark-slate-blue`}>
            Create Your Account As Buyer
          </h2>
            <MultiStepForm />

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
};
export default Home;
