import React from "react";
import Image from "next/image";
import styles from "@/app/styles/styles";

export const StepIndicator = ({ step, currentStep, img, title }) => {
  return (
    <div className="flex-auto flex items-center justify-center flex-col relative">
      <div className="flex flex-col items-center">
        <div
          className={`absolute mt-5 left-1/2 transform -translate-x-1/2 ${
            currentStep >= step ? "border-dark-slate-blue" : "border-gray-300"
          } border-t-8 w-full z-0`}
        ></div>
        <div
          className={`p-4 rounded-full ${
            currentStep >= step
              ? "bg-dark-slate-blue text-white"
              : "bg-dark-slate-blue-300 text-white"
          } relative z-10`}
          style={{ minWidth: "50px", minHeight: "50px" }}
        >
          <Image src={img} height={24} width={24} />
        </div>
        <div className="flex flex-col items-center gap-2 p-3 sm:p-5">
          {" "}
          {/* Adjust padding for smaller screens */}
          <span className={`${styles.inputText} text-center text-gray-500`}>
            Step {step}
          </span>
          <p className={`${styles.heading6} !text-[15px] text-gray text-center text-sm`}>
            {title}
          </p>{" "}
          {/* Adjust font size for smaller screens */}
        </div>
      </div>
    </div>
  );
};

export const Milestone = ({ step, currentStep, img, title, totalSteps }) => {
  const isLastStep = step === totalSteps;

  return (
    <div className="relative flex items-center justify-between w-full">
      {!isLastStep && (
        <div
          className={`absolute top-15 transform -translate-y-1/2 h-2 ${
            currentStep > step ? "bg-dark-slate-blue" : "bg-gray-300"
          }`}
          style={{
            width: "100%",
            left: "50%",
            transform: "translateY(-45px)",
          }}
        />
      )}
      {/* Milestones */}
      <div className="flex items-center justify-between w-full relative z-3">
        <div
          className={`flex flex-col items-center w-full ${
            currentStep >= step ? "text-dark-slate-blue" : "text-gray-300"
          }`}
        >
          <div
            className={`p-4 rounded-full ${
              currentStep >= step
                ? "bg-dark-slate-blue text-white"
                : "bg-gray-300 text-gray-500"
            } relative z-5`}
            style={{ minWidth: "50px", minHeight: "50px" }}
          >
            <Image src={img} height={27} width={27} alt={`Step ${step} icon`} />
          </div>
          <div className="flex flex-col items-center gap-2 p-3 sm:p-5">
            <span className={`${styles.inputText} text-center text-gray-500`}>
              Step {step}
            </span>
            <p
              className={`${styles.heading6} text-gray text-center`}
              style={{ width: "200px" }}
            >
              {title}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
