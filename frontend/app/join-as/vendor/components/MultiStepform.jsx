"use client"

import React, { useState , useEffect} from "react";
import { useRouter } from "next/navigation";
import Step1 from "./Step1";
import Step2 from "./Step2";
import Step3 from "./Step3";
import Step4 from "./Step4";
import styles from "@/app/styles/styles";
import { StepIndicator } from "@/app/shared/components/StepIndicator";
import { NotificationPopup } from "@/app/shared/components/Popups";
import Service from "@/app/lib/services/api.services";
import NotificationHelper from "@/app/lib/utils/notifications";
import { useNotification } from '@/app/lib/utils/NotificationContext';

const services = new Service();

const MultiStepForm = () => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    hasCompany: "No",
    companyName: "",
    companyId : "",
    // companyRegistration: "",
    servicesOffered: "",
    companyEmail: "",
    preferredState: "",
    preferredCity: "",
    preferredNeighborhood: "",
    zipCode: "",
    description: "",
    url: [],
    concierge_information: []
  });

  const [formErrors, setFormErrors] = useState({});
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const [showNotification, setShowNotification] = useState(false);



  const getSteps = () => {
    const baseSteps = [
      {
        title: "Vendor Info",
        component: Step1,
         img: "/static/icon/personal-informmation-icon.svg",
        validate: validateStep1
      }
    ];

  
    if (formData.hasCompany === "No") {
      baseSteps.push({
        title: "Company Registration",
        component: Step2,
         img: "/static/icon/detail-information-icon.svg",
       
        validate: validateStep2
      });
    }


    baseSteps.push(
      {
        title: "Social Presence",
        component: Step3,
        img: "/static/icon/personal-informmation-icon.svg",
        validate: validateStep3
      },
      {
        title: "License & Certifications",
        component: Step4,
         img: "/static/icon/personal-informmation-icon.svg",
        validate: validateStep4
      }
    );

    return baseSteps;
  };



const handleInputChange = (e) => {
  const { name, value } = e.target;
  setFormData(prev => ({ 
    ...prev, 
    [name]: value,
    // Reset company fields when switching to "No"
    ...(name === "hasCompany" && value === "No" ? {
      companyName: "",
      companyId: "" // Changed field
    } : {})
  }));
};

  // Validation functions
  const validateStep1 = () => {
    const errors = {};
    if (!formData.firstName) errors.firstName = "First name required";
    if (!formData.lastName) errors.lastName = "Last name required";
    if (!formData.email) {
      errors.email = "Email required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = "Invalid email format";
    }
    if (!formData.phoneNumber) {
      errors.phoneNumber = "Phone number required";
    } else if (!/^\d{10}$/.test(formData.phoneNumber)) {
      errors.phoneNumber = "Invalid phone number";
    }

    if (formData.hasCompany === "Yes") {
      if (!formData.companyName) errors.companyName = "Company name required";
      if (!formData.companyId)
        errors.companyId = "Registration number required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors = {};
    if (!formData.servicesOffered)
      errors.servicesOffered = "Service offered required";
    if (!formData.companyEmail)
      errors.companyEmail = "Company email required";
    if (!formData.preferredState)
      errors.preferredState = "State required";
    if (!formData.preferredCity)
      errors.preferredCity = "City required";
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => true; // Social links validation if needed
  const validateStep4 = () => true; // License validation if needed

  const handleNext = () => {
    const validators = {
      Step1: validateStep1,
      Step2: validateStep2,
      Step3: validateStep3,
      Step4: validateStep4,
    };

    const isValid = validators[steps[currentStep].component.name]();
    if (!isValid) return;

    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      onSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(prev => prev - 1);
  };

  const [steps, setSteps] = useState(getSteps());

 useEffect(() => {
    const newSteps = getSteps();
    setSteps(newSteps);
    
    // Reset current step if out of bounds
    if (currentStep >= newSteps.length) {
      setCurrentStep(newSteps.length - 1);
    }
  }, [formData.hasCompany]);

  

  const onSubmit = async () => {
    try {
      const result = await services.post("user/vendor-signup", formData);
      setNotificationData({
        title: "Success",
        description: "Form submitted successfully",
        color: "border-green-400",
        iconType: "success",
      });
      router.push("/login");
    } catch (error) {
      setNotificationData({
        title: "Error",
        description: error.message || "Submission failed",
        color: "border-red-400",
        iconType: "danger",
      });
    } finally {
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    }
  };

  return (
    <div className="form-container p-5 max-w-[80%] !w-full !max-height-[100vh]">
      <div className="flex flex-col gap-5">
        <div className="flex justify-center">
          {steps.map((step, index) => (
            <StepIndicator
              key={index}
              step={index + 1}
              currentStep={currentStep + 1}
              title={step.title}
              img={step.img}
              // optional={step.optional}
            />
          ))}
        </div>

        <div className="form-step">
          {React.createElement(steps[currentStep].component, {
            formData,
            formErrors,
            handleInputChange,
            setFormData,
          })}
        </div>

        <div className="flex justify-between mt-6 gap-5">
          {currentStep > 0 && (
            <button
              onClick={handleBack}
              className={`${styles.buttonOutline} px-4 py-2`}
            >
              Back
            </button>
          )}

          <div className="flex-grow flex justify-end">
            <button
              onClick={currentStep === steps.length - 1 ? onSubmit : handleNext}
              className={`${styles.buttonLg} py-2  w-[80px]`}
            >
              {currentStep === steps.length - 1 ? "Submit" : "Next"}
            </button>
          </div>
        </div>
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

export default MultiStepForm;
