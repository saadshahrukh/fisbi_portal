import React, { useState } from "react";
import { PiTrendUpBold, PiTrendDownBold } from "react-icons/pi";
import styles from "@/app/styles/styles";
import Image from "next/image";
import { RiHeart3Fill, RiHeart3Line } from "react-icons/ri";
import { NotificationPopup } from "@/app/shared/components/Popups";
import Service from "@/app/lib/services/api.services";

const services = new Service();
export const PropertyCard = ({
  propertyId,
  userId,
  imageUrl,
  title,
  location,
  price,
  beds,
  baths,
  sqft,
  maxWidth = "485px",
}) => {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });

  const handleFavoriteClick = async () => {
    setLoading(true);
    console.log("Property Id :::::", propertyId);
    console.log("User Id :::::", userId);
    try {
      const response = await services.post("user/property-add-to-favorite", {
        userId,
        propertyId,
      });

      if (response.status) {
        setIsFavorite(!isFavorite);
        setNotificationData({
          title: "Favorite Updated",
          description: isFavorite
            ? "This property has been removed from your favorites."
            : "This property has been added to your favorites.",
          color: isFavorite ? "border-red-500" : "border-green-400",
          iconType: isFavorite ? "remove" : "add",
        });
        setShowNotification(true);
      } else {
        setNotificationData({
          title: "Action Failed",
          description:
            "There was an error adding the property to your favorites. Please try again.",
          color: "border-yellow-500",
          iconType: "error",
        });
        setShowNotification(true);
      }
    } catch (error) {
      console.error("Error adding property to favorites:", error);
      setNotificationData({
        title: "Error",
        description: "An unexpected error occurred. Please try again later.",
        color: "border-red-500",
        iconType: "error",
      });
      setShowNotification(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="group relative rounded-lg w-full p-4 bg-white hover:outline hover:outline-[1px] hover:shadow-lg hover:outline-gray-100"
      style={{ maxWidth }}
    >
      {/* Heart Icon */}
      <div
        className={`absolute rounded-full p-2.5 ${
          isFavorite ? "bg-dark-slate-blue" : "bg-dark-slate-blue-950"
        } hover:bg-light-slate-blue text-white top-[62%] right-4 transform translate-x-[50px] opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-500`}
        onClick={handleFavoriteClick}
        disabled={loading}
      >
        {isFavorite ? (
          <RiHeart3Fill
            size={18}
            className="text-white cursor-pointer h-[18px] w-[18px]"
            aria-hidden="true"
          />
        ) : (
          <RiHeart3Line
            size={18}
            className="text-white cursor-pointer h-[18px] w-[18px]"
            aria-hidden="true"
          />
        )}
      </div>

      {/* Image */}
      <div className="overflow-hidden rounded-lg w-full h-[225px] relative">
        <Image
          src={imageUrl}
          alt={title}
          fill
          className="rounded-lg object-cover object-center transition-transform duration-1000 ease-in-out transform group-hover:scale-110"
        />
      </div>

      {/* Content */}
      <div className="flex flex-col gap-2.5 p-2">
        <h4 className={`${styles.paragraphBold} text-gray`}>{title}</h4>
        <p className={`${styles.inputText} flex items-center`}>
          <Image
            aria-hidden="true"
            alt="location-pin"
            src="/static/icon/location-icon.svg"
            width={16}
            height={16}
            className="mr-1"
          />
          {location}
        </p>
        <p className={`${styles.paragraphBold} text-cool`}>{price}</p>

        {/* Stats */}
        <div className="flex justify-between mt-2">
          {[
            { label: "Beds", value: beds, icon: "/static/icon/beds-icon.svg" },
            {
              label: "Baths",
              value: baths,
              icon: "/static/icon/baths-icon.svg",
            },
            { label: "Sqft", value: sqft, icon: "/static/icon/sqFt-icon.svg" },
          ].map((stat, index) => (
            <span
              key={index}
              className={`${styles.inputText} flex items-center`}
            >
              <Image
                aria-hidden="true"
                alt={stat.label}
                src={stat.icon}
                width={16}
                height={16}
                className="mr-1"
              />
              {stat.label}: &nbsp;<b>{stat.value}</b>
            </span>
          ))}
        </div>

        <div className="border-b-2 border-gray-100"></div>
      </div>

      {showNotification && (
        <NotificationPopup
          title={notificationData.title}
          description={notificationData.description}
          color={notificationData.color}
          iconType={notificationData.iconType}
        />
      )}
    </div>
  );
};

//Dashboard Card
export const DashboardCard = ({
  heading,
  value,
  percentage,
  iconComponent: IconComponent,
  bgImage,
  bgOverlayColor,
}) => {
  const isNegative = parseFloat(percentage) < 0;

  const bgStyle = {
    backgroundImage: bgOverlayColor
      ? `${bgOverlayColor}, url(${bgImage})`
      : `url(${bgImage})`,
    backgroundSize: "cover",
    backgroundPosition: "center",
    backgroundBlendMode: "overlay",
  };

 return (
  <div>
    <div
      className="rounded-3xl shadow-lg p-10 flex flex-col gap-5"
      style={bgStyle}
    >
      <div className="flex flex-row items-start justify-between gap-5">
        <h2 className={`${styles.heading5} text-white break-words w-full`}>
          {heading}
        </h2>
        {IconComponent && (
          <div className="w-6 h-6 flex-shrink-0">
            <IconComponent
              className="text-white w-full h-full"
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      <div className="flex flex-row items-center justify-between">
        <p className={`${styles.heading3} text-white`}>{value}</p>
        <div className="flex flex-row items-center">
          {isNegative ? (
            <PiTrendDownBold className="text-red-500 w-6 h-6" />
          ) : (
            <PiTrendUpBold className="text-green-500 w-6 h-6" />
          )}
          <p className={`${styles.paragraph} text-white ml-2`}>{percentage}</p>
        </div>
      </div>
    </div>
  </div>
);

};
