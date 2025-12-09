"use client"

import React from "react";
import {
  AgentFeedback,
  ConciergeFeedback,
  Transaction,
  LoanApplicationDocs,
} from "@/app/deals-milestone/components/Dailog";

export const MasterComponentNoLoan = ({ state, uploadData, buttonActions }) => {
  const currentStep = state.currentStep;

  return (
    <>
      {currentStep === 4 && (
        <>
          <AgentFeedback />
          <ConciergeFeedback />
          <Transaction />
          <LoanApplicationDocs />
        </>
      )}

      {currentStep === 5 && (
        <>
          <Transaction />
        </>
      )}
    </>
  );
};
