"use client";

import React from "react";
import {
  InitialDeposit,
  RejectedDeal,
  ClosedDeal,
  JustOneMore,
  PleaseWait,
  ClosingDocumentWait,
  ClosingCoordination,
  LoanProcessOngoing,
  WaitingLoanProcess,
  LoanApplicationSubmitted,
  WaitingForConcierge,
  WaitingForClosingProcess,
} from "@/app/deals-milestone/components/Dailog";
import { AgentFeedback } from "@/app/deals-milestone/components/AgentFeedback";
import { ConciergeFeedback } from "@/app/deals-milestone/components/ConciergeFeedback";
import { Transaction } from "@/app/deals-milestone/components/Transaction";
import { LoanApplicationDocs } from "@/app/deals-milestone/components/LoanApplicationDocs";
import AgentBuyer from "@/app/shared/components/AgentBuyer";
import { decryptData } from "@/app/lib/services/crypto";
import ContractUploader from "../ContractUploader";
import { AwaitingVerificationForPayment, FinalDeposit, WaitingForConciergeToFinalize, WaitingForDesposit, WaitingForDespositConfirmation, WaitingForEscrowProcess, WaitingForFinalClosing, WaitingForFinalization, WaitingForPaymentAgreement, WaitingVerificationForPayment } from "../Dailog";



export const MasterComponentLoan = ({ state, uploadData, buttonActions, dealId }) => {
  const currentStep =  state.currentStep ;
  const status = uploadData?.status;
  const stage_num = uploadData?.stage_number;
  const deal_id = uploadData?.deal_id;
  const loan_agreement = uploadData?.loan_agreement;
  const closing_coordination_buyer = uploadData?.closing_coordination_buyer;
  const closing_coordination_seller = uploadData?.closing_coordination_seller;
  const buyer_closingstatment = uploadData?.buyer_closingstatment;
  const seller_closingstatment = uploadData?.seller_closingstatment;
  const buyer_escrow = uploadData?.buyer_escrow;
  const seller_escrow = uploadData?.seller_escrow;
  const buyer_finaldeposit = uploadData?.buyer_finaldeposit;
  const seller_finalclosing = uploadData?.seller_finalclosing;
  const buyer_finalclosing = uploadData?.buyer_finalclosing;
  const buyer_justonemore = uploadData?.buyer_justonemore;
  const seller_justonemore = uploadData?.seller_justonemore;
  const role = decryptData(localStorage.getItem("role") || "buyer");

  return (
    <>
    {currentStep === 4 && stage_num == 4 && (
  <>
    {(() => {
      const loanAgreementSigned = loan_agreement === "true" || loan_agreement === true;

      // CASE 3: Loan Agreement Signed (regardless of status naming)
      if (loanAgreementSigned && status === "waitingForBuyer") {
        return (
          <>
            {role === "buyer" && <ContractUploader />}
            {role === "concierge" && <ClosingCoordination />}
          </>
        );
      }

      // CASE 1: Buyer needs to upload initial docs (loan_agreement is false OR missing)
      if (status === "waitingForBuyer" && !loanAgreementSigned) {
        return (
          <>
            {role === "buyer" && <LoanApplicationDocs />}
            {role === "concierge" && (
              <>
                <AgentBuyer dealId={dealId} />
                <LoanProcessOngoing />
              </>
            )}
            {role === "seller" && <WaitingLoanProcess />}
          </>
        );
      }

      // CASE 2: Concierge reviewing docs (loan_agreement is false OR missing)
      if (status === "waitingForConcierge" && !loanAgreementSigned) {
        return (
          <>
            {role === "buyer" && <LoanApplicationSubmitted />}
            {role === "concierge" && <ClosingCoordination />}
          </>
        );
      }

      return null;
    })()}
  </>
)}

      {currentStep === 5 && (
        <>
        {/* CASE 1 */}
        {status === "waitingForConcierge" && (
           <>  
           {role === "concierge" && ( <ClosingCoordination />)}
            {role === "buyer" || "seller" && (<WaitingForConcierge />)} 
            
          </>

          )}


          {/* CASE 2 */} 

         {status === "waitingForSeller" && (
           <>  
           {role === "concierge" && ( <WaitingForClosingProcess />)}
           {role === "buyer" || "seller" && (<ContractUploader />)} 
           {role === "buyer" &&  closing_coordination_buyer ==="true" ? (<WaitingForClosingProcess/>) : null}
           {role === "seller" &&  closing_coordination_seller ==="true" ? (<WaitingForClosingProcess/>) : null}

          </>

          )}


          {/* CASE 3 Concierge upload escrow*/}

           {status === "waitingForEscrow" && (
           <>  
           {role === "concierge" && ( <ClosingCoordination />)}
           {role === "buyer" || "seller" && (<WaitingForConcierge />)} 
           
          </>

          )}

          {/* CASE 4 ESCROW DOC proceed */}

           {status === "waitingForEscrowToProceed" && (
          <>  
           {role === "concierge" && (<WaitingForEscrowProcess />)}
           {role === "buyer" || "seller" && (<ContractUploader />)}    
           {role === "buyer" && buyer_escrow === "true" ? (<WaitingForEscrowProcess />) : null}
           {role === "seller" && seller_escrow === "true" ? (<WaitingForEscrowProcess />) : null}

          </>

          )}

           {/* CASE 5 uploading closing Statment */}

           {status === "waitingForClosingStatement" && (
          <>  
           {role === "concierge" && (<ClosingCoordination />)}
           {role === "buyer" || "seller" && (<WaitingForConcierge />)}    
          </>

          )}

          
          {/* CASE 6 closing Statment Proceed */}

          {status === "waitingForClosingStatementToProceed" && (
          <>  
           {role === "concierge" && (<WaitingForClosingProcess/>)}
           {role === "buyer" || "seller" && (<ContractUploader />)}  
           {role === "seller" && seller_closingstatment === "true" ? (<WaitingForClosingProcess/>): null} 
           {role === "buyer" && buyer_closingstatment === "true" ? (<WaitingForClosingProcess/>): null}  
          </>

          )}

           {/* CASE 7 Upload Payment agreement */}

          {status === "waitingForPaymentAgreement" && (
          <>  
           {role === "concierge" && (<ClosingCoordination/>)}
           {role === "buyer" || "seller" && (<WaitingForConcierge/>)}  
          </>

          )}

            {/* CASE 8 Payment agreement Proceed */}

          {status === "waitingForPaymentAgreementToProceed" && (
          <>  
           {role === "concierge" && (<WaitingForPaymentAgreement/>)}
           {role === "seller" && (<WaitingForPaymentAgreement/>)} 
           {role === "buyer" && (<ContractUploader/>)}  
          </>

          )}

             {/* CASE 9 Waiting For Initial Deposit */}

          {status === "waitingForInitialDeposit" && (
          <>  
           {role === "concierge" || "seller" && (<WaitingForDesposit/>)}
           {/* {role === "seller" && (<WaitingForDesposit/>)}  */}
           {role === "buyer" && (<InitialDeposit/>)}  
          </>

          )}

           {/* CASE 10 Payment Confirmation by Concierge */}

          {status === "ConfirmationForInitialDeposit" && (
          <>  
           {role === "concierge" || "seller" && (<WaitingForDesposit/>)}
           {/* {role === "seller" && (<WaitingForDesposit/>)}  */}
           {role === "buyer" && (<WaitingForDespositConfirmation/>)}  
          </>

          )} 
        </>
        
      )}

      {currentStep === 6 && (
        <>

        {/* CASE 1 waiting for final deposit from buyer side  */}
          { status === "waitingForFinalDeposit" && ( 
            <>  
           {role === "seller" && buyer_finaldeposit === "true" ? (<AwaitingVerificationForPayment/> ): null}
           {role === "buyer" && buyer_finaldeposit === "true" ? (<WaitingVerificationForPayment/> ): null}         
           {role === "concierge" || "seller" && ( <AwaitingVerification/>)}
           {role === "buyer" && ( <FinalDeposit/>)}
            </>       
            )}


        {/* Case 2 Uploading Final CLosing  */}

          { status === "waitingForFinalClosing" && ( 
            <>  
           {role === "concierge"  && ( <ClosingCoordination/>)}
           {role === "buyer" || "seller" && ( <WaitingForConcierge/>)}
            </>       
            )}


        {/* Case 3 Proceeding Final CLosing  */}

          { status === "waitingForFinalClosingToProceed" && ( 
            <>  
           {role === "buyer" && buyer_finalclosing ==="true" ? (<WaitingForFinalClosing/>) : null }
           {role === "seller" && seller_finalclosing ==="true" ? (<WaitingForFinalClosing/>) : null }
           {role === "concierge"  && ( <WaitingForFinalClosing/>)}
           {role === "buyer" || "seller" && ( <ContractUploader/>)}
          
            </>       
            )}

          {/* Case 4 Just one more thing  */}

          { status === "waitingForBothSide" && ( 
            <>  
           {role === "buyer" && buyer_justonemore ==="true" ? (<WaitingForConciergeToFinalize/>) : null }
           {role === "seller" && seller_justonemore ==="true" ? (<WaitingForConciergeToFinalize/>) : null }
           {role === "concierge"  && ( <WaitingForFinalization/>)}
           {role === "buyer" || "seller" && (<JustOneMore />)}
          
            </>       
            )}

             {/* Case 5 DEAL CLOSEDDD */}

          { status === "dealClosed"  && ( 
            <>  
           {role === "buyer" || "seller" || "concierge" && (<ClosedDeal />)}      
            </>       
            )}

              {/* Case 6 DEAL Rejected */}

          { status === "dealRejected"  && ( 
            <>  
           {role === "buyer" || "seller" || "concierge" && (<RejectedDeal />)}      
            </>       
            )}





        </>
      )}
    </>
  );
};
