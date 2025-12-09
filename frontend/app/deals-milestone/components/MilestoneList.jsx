import React, { useState, useRef, useEffect } from "react";
import { Milestone } from "@/app/shared/components/StepIndicator";

export const MilestonesList = [
  {
    step: 1,
    img: "/static/icon/personal-informmation-icon.svg",
    title: "Initial Interest",
  },
  {
    step: 2,
    img: "/static/icon/detail-information-icon.svg",
    title: "Negotiation",
  },
  {
    step: 3,
    img: "/static/icon/broker-information-icon.svg",
    title: "Contract Execution",
  },
  {
    step: 4,
    img: "/static/icon/loan-officer-icon.svg",
    title: "Loan Process",
  },
  {
    step: 5,
    img: "/static/icon/loan-officer-icon.svg",
    title: "Closing Process",
  },
  {
    step: 6,
    img: "/static/icon/loan-officer-icon.svg",
    title: "Transaction",
  },
];

export const MilestoneContainer = ({ milestones, currentStep, terms }) => {
  const milestoneContainerRef = useRef(null);
  const [showAll, setShowAll] = useState(false);

  const hasLoan = terms === "true";

  const filteredMilestones = hasLoan
    ? milestones
    : milestones.filter((m) => m.title !== "Loan Process");

  const adjustedStep = hasLoan
    ? currentStep
    : currentStep > 3
    ? currentStep - 1 // shift steps if loan process is removed
    : currentStep;

  useEffect(() => {
    const milestoneContainer = milestoneContainerRef.current;
    if (!milestoneContainer) return;

    const handleScroll = () => {
      if (
        milestoneContainer.scrollLeft + milestoneContainer.clientWidth >=
        milestoneContainer.scrollWidth - 10
      ) {
        setShowAll(true);
      }
    };

    milestoneContainer.addEventListener("scroll", handleScroll);
    return () => milestoneContainer.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="w-full bg-white rounded-lg shadow-md p-3 overflow-hidden">
      <div
        ref={milestoneContainerRef}
        className="milestone-container flex overflow-x-auto gap-4 scrollbar-hide"
      >
        {filteredMilestones.map(({ img, title }, index) => (
          <div key={title} className="milestone flex-shrink-0">
            <Milestone
              step={index + 1} // numbering fix for UI
              currentStep={adjustedStep} // active highlight fix
              img={img}
              title={title}
            />
          </div>
        ))}
      </div>
    </div>
  );
};
