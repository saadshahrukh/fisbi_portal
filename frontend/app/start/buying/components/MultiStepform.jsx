import React, { useState } from "react";
//Tabs
import Step1 from "./Step1.jsx";
import Step2 from "./Step2.jsx";
import Step3 from "./Step3.jsx";
import Step4 from "./Step4.jsx";
//Styles
import styles from "@/app/styles/styles.js";
// Shared Components
import { StepIndicator } from "@/app/shared/components/StepIndicator.jsx";
import { NotificationPopup } from "@/app/shared/components/Popups.jsx";
// Services
import Service from "@/app/lib/services/api.services.js";

import { useRouter } from "next/navigation.js";

const services = new Service();

const MultiStepForm = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phoneNumber: "",
    maxPriceRange: "",
    buyingTimeline: "",
    preferredState: "",
    preferredCity: "",
    preferredNeighborhood: "",
    exchange1031: false,
    allCash: false,
    financing: false,
    sourceOfFundDescription: "",
    other: false,
    inEscrow: "No",
    sellingProperty: "No",
    hasBroker: "No",
    readyToSearch: "No",
    loanOfficer: "No",
    prequalificationLetter: "No",
    prequalificationLetterFile: null,
    brokerFirstName: "",
    brokerLastName: "",
    brokerEmail: "",
    brokerPhoneNumber: "",
    brokerCompanyName: "",
    loanOfficerFirstName: "",
    loanOfficerLastName: "",
    loanOfficerEmail: "",
    loanOfficerPhoneNumber: "",
    loanOfficerCompanyName: "",
    states: [],
    cities: [],
  });

  const [formErrors, setFormErrors] = useState({});
  const [fileName, setFileName] = useState("");
  const [notificationData, setNotificationData] = useState({
    title: "",
    description: "",
    color: "",
    iconType: "",
  });
  const [showNotification, setShowNotification] = useState(false);

  const formatCurrency = (value) => {
    if (!value) return "";
    const cleanedValue = value.replace(/,/g, "");
    const [whole, decimal] = cleanedValue.split(".");
    const formattedWhole = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return decimal ? `${formattedWhole}.${decimal}` : formattedWhole;
  };

  const formatPhoneNumberToNumber = (phoneNumberText) => {
    if (!phoneNumberText) return "";
    const cleaned = phoneNumberText.replace(/\D/g, "");
    return cleaned;
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    let updatedValue = type === "checkbox" ? checked : value;

    if (
      name === "phoneNumber" ||
      name === "loanOfficerPhoneNumber" ||
      name === "brokerPhoneNumber"
    ) {
      updatedValue = formatPhoneNumberToNumber(value);
    }

    if (name === "maxPriceRange") {
      updatedValue = formatCurrency(value.replace(/[^\d.]/g, ""));
    }

    // Update the form data state
    setFormData({ ...formData, [name]: updatedValue });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    const maxFileSize = 5 * 1024 * 1024;
    const errors = {};

    // Validate file input
    if (!file) {
      errors.prequalificationLetterFile = "No file selected.";
    } else if (file.type !== "application/pdf") {
      errors.prequalificationLetterFile = "Only PDF files are allowed.";
    } else if (file.size > maxFileSize) {
      errors.prequalificationLetterFile = "File size must be less than 5 MB.";
    } else {
      // Valid file: update state
      setFileName(file.name);
      setFormData((prevData) => ({
        ...prevData,
        prequalificationLetterFile: file,
      }));
      setFormErrors({});
      return true;
    }

    // Set errors if validation fails
    setFormErrors(errors);

    return false;
  };

  const isValidEmail = (email) => /^[^@ ]+@[^@ ]+\.[^@ .]{2,}$/.test(email);
  const isValidPhoneNumber = (phone) => /^\+?1?\d{10}$/.test(phone);

  // Validation functions for each step
  const validateStep1 = () => {
    const errors = {};
    const { firstName, lastName, email, phoneNumber } = formData;
    if (!firstName) errors.firstName = "First name is required";
    if (!lastName) errors.lastName = "Last name is required";
    if (!email) {
      errors.email = "Email is required";
    } else if (!isValidEmail(email)) {
      errors.email = "Email is not valid";
    }
    if (!phoneNumber) {
      errors.phoneNumber = "Phone number is required";
    } else if (!isValidPhoneNumber(phoneNumber)) {
      errors.phoneNumber = "Invalid phone number. Use 10 digits, optional +1.";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = () => {
    const errors = {};
    const requiredFields = {
      maxPriceRange: "Maximum price range",
      buyingTimeline: "Buying timeline",
      preferredState: "Preferred State",
      preferredCity: "Preferred city",
      preferredNeighborhood: "Preferred neighborhood",
    };

    // Check required fields
    Object.keys(requiredFields).forEach((field) => {
      if (!formData[field]) {
        errors[field] = `${requiredFields[field]} is required`;
      }
    });

    // Additional checks
    if (formData.other && !formData.sourceOfFundDescription) {
      errors.sourceOfFundDescription = "Source of fund description is required";
    }
    if (
      formData.prequalificationLetter === "Yes" &&
      !formData.prequalificationLetterFile
    ) {
      errors.prequalificationLetterFile = "Prequalification letter is required";
    }

    // At least one source of funds
    const hasSelectedSourceOfFunds = [
      formData.exchange1031,
      formData.allCash,
      formData.financing,
      formData.other,
    ].some(Boolean);
    if (!hasSelectedSourceOfFunds) {
      errors.sourcesOfFunds = "At least one source of funds is required";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep3 = () => {
    const errors = {};
    if (formData.hasBroker === "Yes") {
      const {
        brokerFirstName,
        brokerLastName,
        brokerEmail,
        brokerPhoneNumber,
      } = formData;

      // Broker field validations
      if (!brokerFirstName)
        errors.brokerFirstName = "Broker first name is required";
      if (!brokerLastName)
        errors.brokerLastName = "Broker last name is required";
      if (!brokerEmail) {
        errors.brokerEmail = "Broker email is required";
      } else if (!isValidEmail(brokerEmail)) {
        errors.brokerEmail = "Broker email is not valid";
      }
      if (!brokerPhoneNumber) {
        errors.brokerPhoneNumber = "Broker phone number is required";
      } else if (!isValidPhoneNumber(brokerPhoneNumber)) {
        errors.brokerPhoneNumber =
          "Invalid phone number. Use 10 digits, optional +1.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep4 = () => {
    const errors = {};
    if (formData.loanOfficer === "Yes") {
      const {
        loanOfficerFirstName,
        loanOfficerLastName,
        loanOfficerEmail,
        loanOfficerPhoneNumber,
      } = formData;

      // Loan officer field validations
      if (!loanOfficerFirstName)
        errors.loanOfficerFirstName = "Loan Officer first name is required";
      if (!loanOfficerLastName)
        errors.loanOfficerLastName = "Loan Officer last name is required";
      if (!loanOfficerEmail) {
        errors.loanOfficerEmail = "Loan officer email is required";
      } else if (!isValidEmail(loanOfficerEmail)) {
        errors.loanOfficerEmail = "Loan officer email is not valid";
      }
      if (!loanOfficerPhoneNumber) {
        errors.loanOfficerPhoneNumber = "Loan Officer phone number is required";
      } else if (!isValidPhoneNumber(loanOfficerPhoneNumber)) {
        errors.loanOfficerPhoneNumber =
          "Invalid phone number. Use 10 digits, optional +1.";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Next button click
  const handleNext = () => {
    const validationMap = {
      1: validateStep1,
      2: (formData) =>
        formData.hasBroker === "Yes" || formData.loanOfficer === "Yes"
          ? validateStep2()
          : true,
      3: (formData) =>
        formData.loanOfficer === "Yes" ? validateStep3() : validateStep4(),
      4: validateStep4,
    };

    const isValid = validationMap[currentStep]
      ? validationMap[currentStep](formData)
      : true;

    if (isValid) {
      setCurrentStep((prevStep) => prevStep + 1);
    }
  };

  // Handle Back button click
  const handleBack = () => {
    setCurrentStep((prevStep) => prevStep - 1);
  };

  const handleSkip = async () => {
    const { firstName, lastName, email, phoneNumber } = formData;
    const newFormData = new FormData();

    // Append required fields to the FormData object
    newFormData.append("firstName", firstName || "");
    newFormData.append("lastName", lastName || "");
    newFormData.append("email", email || "");
    newFormData.append("phoneNumber", phoneNumber || "");

    try {
      const result = await services.post("user/buyer-signup", newFormData);

      const notificationData = {
        title: result.status
          ? "Registration Successful"
          : "Registration Failed",
        description: result.status
          ? "You have successfully signed up. Welcome!"
          : result.message ||
            "There was an issue with your registration. Please try again.",
        color: result.status ? "border-green-400" : "border-red-400",
        iconType: result.status ? "success" : "danger",
      };

      setNotificationData(notificationData);
      setShowNotification(true);

      // Redirect after 3 seconds if successful
      if (result.status) {
        setTimeout(() => {
          setShowNotification(false);
          router.push("/login");
        }, 3000);
      } else {
        setTimeout(() => setShowNotification(false), 3000);
      }
    } catch (err) {
      setNotificationData({
        title: "Registration Error",
        description:
          err.message ||
          "An unexpected error occurred. Please try again later.",
        color: "border-red-400",
        iconType: "danger",
      });
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    }
  };

  // Handle form submission
  const onSubmit = async () => {
    // Validate the form based on the current step
    const stepValidators = {
      1: validateStep1,
      2: validateStep2,
      3: formData.hasBroker === "Yes" ? validateStep3 : validateStep4,
      4: validateStep4,
    };

    const isValid =
      stepValidators[currentStep] && stepValidators[currentStep]();

    if (!isValid) return; // If validation fails, stop the submission

    // Prepare form data for submission
    const { prequalificationLetterFile, ...dataForSubmission } = formData;
    const newFormData = new FormData();

    // Handle prequalification letter file
    if (formData?.prequalificationLetter === "Yes") {
      newFormData.append("file", prequalificationLetterFile);
    }

    // Append other form data to the FormData object
    Object.entries(dataForSubmission).forEach(([key, value]) => {
      if (key !== "images") newFormData.append(key, value);
    });

    try {
      const result = await services.post("user/buyer-signup", newFormData);
      // Success or failure notification
      const notificationData = {
        title: result.status
          ? "Registration Successful"
          : "Registration Unsuccessful",
        description: result.status
          ? "Your signup was completed successfully. Welcome aboard!"
          : result.message ||
            "An issue occurred during signup. Please try again.",
        color: result.status ? "border-green-400" : "border-red-400",
        iconType: result.status ? "success" : "danger",
      };

      setNotificationData(notificationData);
      setShowNotification(true);

      // Redirect after showing success notification for 3 seconds
      if (result.status) {
        setTimeout(() => {
          setShowNotification(false);
          router.push("/login");
        }, 3000);
      } else {
        setTimeout(() => {
          setShowNotification(false);
        }, 3000);
      }
    } catch (err) {
      // Error notification
      setNotificationData({
        title: "Error",
        description:
          err.message ||
          "An unexpected error occurred. Please try again later.",
        color: "border-red-400",
        iconType: "danger",
      });
      setShowNotification(true);
      setTimeout(() => {
        setShowNotification(false);
      }, 3000);
    }
  };

  return (
    <div className="form-container p-5 max-w-[80%] !w-full !max-h-[100vh]">
      <div className="flex flex-col gap-5">
        {/* Step Indicators */}
        <div className="flex items-start justify-center ">
          <StepIndicator
            step={1}
            currentStep={currentStep}
            img="/static/icon/personal-informmation-icon.svg"
            title="Personal Information"
          />
          <StepIndicator
            step={2}
            currentStep={currentStep}
            img="/static/icon/detail-information-icon.svg"
            title="Detailed Information"
            optional={true}
          />
          {formData.hasBroker === "Yes" && (
            <StepIndicator
              step={3}
              currentStep={currentStep}
              img="/static/icon/broker-information-icon.svg"
              title="Broker Information"
            />
          )}
          {formData.loanOfficer === "Yes" && (
            <StepIndicator
              step={formData.hasBroker === "Yes" ? 4 : 3}
              currentStep={currentStep}
              img="/static/icon/loan-officer-icon.svg"
              title="Lender Information"
            />
          )}
        </div>

        {/* Form Steps */}
        {currentStep === 1 && (
          <Step1
            formData={formData}
            formErrors={formErrors}
            handleInputChange={handleInputChange}
          />
        )}
        {currentStep === 2 && (
          <Step2
            formData={formData}
            formErrors={formErrors}
            handleInputChange={handleInputChange}
            handleFileChange={handleFileChange}
            setFormErrors = {setFormErrors}
            fileName={fileName}
            setFormData={setFormData}
          />
        )}
        {formData.hasBroker === "Yes" && currentStep === 3 && (
          <Step3
            formData={formData}
            formErrors={formErrors}
            handleInputChange={handleInputChange}
          />
        )}
        {formData.loanOfficer === "Yes" &&
          currentStep === (formData.hasBroker === "Yes" ? 4 : 3) && (
            <Step4
              formData={formData}
              formErrors={formErrors}
              handleInputChange={handleInputChange}
            />
          )}

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6 gap-5">
          {currentStep > 1 && (
            <button
              onClick={handleBack}
              className={`${styles.buttonText} ${styles.buttonOutline} px-4 py-2`}
            >
              Back
            </button>
          )}

          <div className="flex justify-end flex-grow">
            {currentStep === 1 && (
              <button
                onClick={handleNext}
                className={`${styles.buttonText} ${styles.buttonFit} w-full px-4 py-3`}
              >
                Next
              </button>
            )}

            {((currentStep === 2 &&
              formData.hasBroker === "No" &&
              formData.loanOfficer === "No") ||
              (currentStep === 3 &&
                formData.hasBroker === "Yes" &&
                formData.loanOfficer === "No") ||
              (currentStep === 3 &&
                formData.hasBroker === "No" &&
                formData.loanOfficer === "Yes") ||
              (currentStep === 4 && formData.loanOfficer === "Yes")) && (
              <button
                onClick={onSubmit}
                className={`${styles.buttonText} ${styles.buttonFit} px-4 py-2`}
              >
                Submit
              </button>
            )}

            {((currentStep === 2 &&
              (formData.hasBroker === "Yes" ||
                formData.loanOfficer === "Yes")) ||
              (currentStep === 3 &&
                formData.hasBroker === "Yes" &&
                formData.loanOfficer === "Yes")) && (
              <button
                onClick={handleNext}
                className={`${styles.buttonText} ${styles.buttonFit} px-10 py-2`}
              >
                Next
              </button>
            )}
          </div>
        </div>

        <div className="flex justify-center mt-6">
          {currentStep === 2 && (
            <button
              onClick={handleSkip}
              className={`${styles.buttonText} px-4 py-2 hover:text-dark-slate-blue`}
            >
              Skip this Step
            </button>
          )}
        </div>
      </div>

      {/* Notification Popup */}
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
