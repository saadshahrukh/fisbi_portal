import React from "react";
import Image from "next/image";
import styles from "@/app/styles/styles";
import { CountdownTimer } from "@/app/components/Timer";

// Reusable BaseInfo component
export const BaseInfo = ({
  imgStyle = {},
  titleStyle,
  title,
  titleThree,
  message,
  titleTwo,
  buttonText,
  imageSrc,
  imageAlt,
  imageWidth = 120,
  imageHeight = 120,
  onButtonClick,
  messageWidth = "w-full",
  showTimer = false,
  targetDate,
  timerTitle,
}) => (
  <div className="flex flex-col items-center w-full gap-3 bg-white rounded-lg shadow-md p-7">
    <Image
      src={imageSrc}
      alt={imageAlt}
      width={imageWidth}
      height={imageHeight}
      style={imgStyle}
    />
    <div className="text-center flex flex-col items-center gap-2.5">
    {titleThree && (
        <h6 className={`${styles.heading5} text-gray`}>{titleThree}</h6>
      )}
      <h4  style={titleStyle} className={`${styles.heading4} text-gray`}>{title}</h4>
      {showTimer && targetDate && (
        <CountdownTimer targetDate={targetDate} TimerTitle={timerTitle} />
      )}
      {titleTwo && (
        <h4 className={`${styles.heading4} text-gray`}>{titleTwo}</h4>
      )}
      <p className={`${styles.inputText} text-gray ${messageWidth}`}>
        {message}
      </p>
      {buttonText && (
        <button
          className={`${styles.buttonText} ${styles.buttonFit} px-4 py-2`}
          onClick={onButtonClick}
        >
          {buttonText}
        </button>
      )}
    </div>
  </div>
);
