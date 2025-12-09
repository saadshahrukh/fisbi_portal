import React from "react";
import { BaseInfo } from "./DealsInfo";
import { useState } from "react";
import NotificationHelper from "@/app/lib/utils/notifications";  //for notifications
import { useNotification } from '@/app/lib/utils/NotificationContext';

export const TermsExpirationPeriod = ({ targetDate , onDownload }) => (
  <BaseInfo
    title="Contract Submission Deadline"
    message="Please download the contract provided by the concierge. Ensure it is manually signed and submitted before the deadline."
    buttonText="Download Contract"
    showTimer={true}
    targetDate={targetDate}
    timerTitle="Time Remaining for Submission"
    titleTwo="Contract Execution Document"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution Process"
    onButtonClick={()=> {console.log("Button Clicked")}}
  />
);


// altered as per need


// export const TermsExpirationPeriodBuyer = ({targetDate , onDownload , targetDatee , onUpload}) => (
//   <BaseInfo
//     message="Kindly download the contract shared by the concierge as it has to be signed manually"
//     buttonText="Download"
//     showTimer={true}
//     targetDate= {targetDate}
//     timerTitle="Terms Expiration Period"
//     titleTwo="Contract Execution Document"
//     imageSrc="/images/waiting.gif"
//     imageAlt="Contract Execution Process"
//     onButtonClick={onDownload}
//   />
// );


export const TermsExpirationPeriodBuyer = ({
  targetDate,
  onDownload, // handleDownloadPDF from parent
}) => {
  const { showNotificationPopup } = useNotification();
  const [step, setStep] = useState("download");
  const [loading, setLoading] = useState(false);

  const handleDownloadClick = async () => {
    try {
      setLoading(true);
      await onDownload(); // call parent download function

      setStep("done"); // hide button
      showNotificationPopup(
        NotificationHelper.documentDownloadSuccess.title,
        NotificationHelper.documentDownloadSuccess.description,
        NotificationHelper.documentDownloadSuccess.color,
        NotificationHelper.documentDownloadSuccess.iconType
      );
    } catch (err) {
      console.error("Download failed:", err);
      alert("Failed to download contract!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 bg-white rounded shadow-lg">
      <BaseInfo
        message="Kindly download the contract shared by the concierge as it has to be signed manually"
        buttonText={
          step === "download"
            ? loading
              ? "Downloading..."
              : "Download"
            : "" 
        }
        showTimer={true}
        targetDate={targetDate}
        timerTitle="Terms Expiration Period"
        titleTwo="Contract Execution Document"
        imageSrc="/images/waiting.gif"
        imageAlt="Contract Execution Process"
        onButtonClick={step === "download" ? handleDownloadClick : null}
      />
    </div>
  );
};



export const ContractFailed = () => (
  <BaseInfo
    title="Contract Submission Failed"
    message="The contract was canceled as it was not signed within the required timeframe."
    buttonText="Download"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Failed"
    onButtonClick={() => console.log("Download clicked")}
  />
);

export const ContractExecutionDoc = () => (
  <BaseInfo
    title="Contract Execution"
    message="Download the contract shared by the concierge and sign it manually."
    buttonText="Download"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    onButtonClick={() => console.log("Download clicked")}
  />
);

export const WaitingForConcierge = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the concierge upload the necessary document for the next stage"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);
export const WaitingForClosingProcess = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the interested parties review and accept the closing documents"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);
export const WaitingForPaymentAgreement = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the interested parties review and accept the Payment Agreement"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const WaitingForFinalClosing = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the interested parties review and accept the Final Closing Agreement"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const WaitingForConciergeToFinalize = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the concierge verfies and complete or reject the deal."
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const WaitingForDesposit = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the interested parties will make initial deposit"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const WaitingForDespositConfirmation = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the Concierge Aprroved the initial Payment"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);


export const WaitingForEscrowProcess = () => (
  <BaseInfo
    title="Please Wait"
    message="Please wait while the interested parties review and accept the Escrow documents"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);


export const ContractSubmitted = () => (
  <BaseInfo
    title="Contract Submitted"
    message="Your contract has been submitted. The concierge is reviewing it."
    buttonText="Download"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Review"
    onButtonClick={() => console.log("Download clicked")}
  />
);

export const ChangesForward = () => (
  <BaseInfo
    title="Changes Submitted"
    message="Your amendments to the Letter of Interest have been sent for review."
    buttonText="Download"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Amendment"
    onButtonClick={() => console.log("Download clicked")}
  />
);

export const LoanApplicationSubmitted = () => (
  <BaseInfo
    title="Loan Application Submitted"
    message="Your loan application is under review. Please wait for approval. Keep your concierge updated on your loan status."
    imageSrc="/images/waiting.gif"
    imageAlt="Loan Application Review"
    messageWidth="w-3/4"
  />
);

export const ClosingDocumentWait = () => {
  <BaseInfo 
   title="Please Wait" 
    message="Please wait while the interested parties review and accept the closing document."
    imageSrc="/images/waiting.gif"
    imageAlt="Waiting For Closing Document"
  />
}

export const TermsExpiredAgent = () => (
  <BaseInfo
    title="Terms Expired"
    message="The expiration period for the agreed upon terms has been reached."
    imageSrc="/images/timer.png"
    imageWidth={230}
    imageAlt="Terms Expired Timer"
  />
);

export const TermsSubmittedAgent = () => (
  <BaseInfo
    title="Terms Submitted"
    message="Please wait while the other party accept the terms."
    imageSrc="/images/timer.gif"
    imageAlt="Terms Expiry Timer"
  />
);

export const ConciergeApprovalPending = () => (
  <BaseInfo
    title="Awaiting Concierge Approval"
    message="Your contract is pending approval by the concierge. Please check back later."
    buttonText="View Details"
    imageSrc="/images/waiting.gif"
    imageAlt="Concierge Approval Pending"
    onButtonClick={() => console.log("View Details clicked")}
  />
);

export const AccessRestricted = () => (
  <BaseInfo
    title="Access Restricted"
    message="You do not have permission to access this contract stage."
    buttonText="Go Back"
    imageSrc="/images/access_denied.png"
    imageAlt="Access Denied"
    onButtonClick={() => console.log("Go Back clicked")}
  />
);

export const NegotiationInProgress = () => (
  <BaseInfo
    title="Negotiations in Progress"
    message="Negotiations are ongoing. Please wait for further updates."
    imageSrc="/images/waiting.gif"
    imageAlt="Negotiation Process"
  />
);

export const LoanProcessOngoing = () => (
  <BaseInfo
    title="Loan Process Ongoing"
    message="The buying party is currently settling terms for their loan. Make sure to receive timely updates from the buyer and upload the loan agreement once finalized"
    imageSrc="/images/waiting.gif"
    imageAlt="Negotiation Process"
    messageWidth="w-2/4"
  />
);

export const ClosingCoordination = () => (
  <BaseInfo
    title="Closing Coordination"
    message="Please coordinate with the Escrow title agency and share necessary documents with interested parties via the document vault in your taskbar. You can use 'My Tasks' to create an objective checklist. Click 'Proceed' once all tasks are completed."
    imageSrc="/images/closing.gif"
    imageAlt="Closing Process"
    imageWidth={200}
    messageWidth="w-2/4"
  />
);

export const PleaseWait = () => (
  <BaseInfo
    title="Please Wait"
    message="Please instruct the buyer to transfer the remaining amount and click on proceed once the transfer of funds has been confirmed by both parties."
    imageSrc="/images/mob.gif"
    imageAlt="Waitng Screen"
    imageWidth={150}
    messageWidth="w-2/4"
   
  />
);

export const PleaseWaitForBuyerSign = () => (
  <BaseInfo
    title="Please Wait"
    message="Please Wait For the Buyer to the Sign the Document"
    imageSrc="/images/waiting.gif"
    imageAlt="Waitng Screen"
   
  />
);


export const WaitingForFinalization = () => (
  <BaseInfo
    title="Please Wait"
    message="Please Wait While the Both parties proceed to thier closing"
    imageSrc="/images/waiting.gif"
    imageAlt="Waitng Screen"
   
  />
);

export const WaitingLoanProcess = () => (
  <BaseInfo
    title="Please Wait"
    message="Please Wait While the Loan Process is completed"
    imageSrc="/images/waiting.gif"
    imageAlt="Waitng Screen"
   
  />
);

export const JustOneMore = () => (
  <BaseInfo
    title="Just one more thing"
    message="Please upload the closing packages that you have received from both parties."
    imageSrc="/images/loc.gif"
    imageAlt="Waitng Screen"
    imageWidth={150}
    messageWidth="w-3/4"
  />
);

export const ClosedDeal = () => (
  <BaseInfo
    title="Your Deal has been Closed Successfully"
    titleThree="Congratulations"
    imageSrc="/images/smiley.gif"
    imageAlt="Waitng Screen"
    imageWidth={150}
  />
);

export const RejectedDeal = () => (
  <BaseInfo
    title="Your Deal has been Rejected"
    titleThree="Deal Rejected"
    imageSrc="/images/sad.gif"
    imageAlt="Waitng Screen"
    imageWidth={110}
  />
);

export const InitialDeposit = () => (
  <BaseInfo
    title="Initial Deposit"
   message="Please make your initial deposit towards the property. Once you have deposited the amount, click on the ‘Proceed’ Button for transaction verification"
    imageSrc="/images/mob.gif"
    messageWidth= "w-2/3"
    imageAlt="Waitng Screen"
    imageWidth={150}
  />
);

export const FinalDeposit = () => (
  <BaseInfo
    title="Final Deposit"
   message="Please Transfer the remaining amount. Once you have deposited the amount, click on the ‘Proceed’ Button for transaction verification"
    imageSrc="/images/mob.gif"
    messageWidth= "w-2/3"
    imageAlt="Waitng Screen"
    imageWidth={150}
  />
);

export const AwaitingVerification = () => (
  <BaseInfo
    title="Awaiting Verification"
    message="Please wait while the buying parties transfer the remaining amount"
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const AwaitingVerificationForPayment = () => (
  <BaseInfo
    title="Awaiting Verification"
    message="Please wait while the buying parties transfer the remaining amount.Click on Proceed once transaction is been verified on your end."
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);

export const WaitingVerificationForPayment = () => (
  <BaseInfo
    title="Awaiting Verification"
    message="Please wait while the selling parties verified transaction on their end."
    imageSrc="/images/waiting.gif"
    imageAlt="Contract Execution"
    messageWidth="w-3/4"
  />
);


export const StageonePeriodBuyer = ({targetDate}) => (

  <BaseInfo   
  title="Terms Expiration Period"
  showTimer={true}
  targetDate={targetDate}
  imgStyle={{ display: "none"  }}
  
  />

);
