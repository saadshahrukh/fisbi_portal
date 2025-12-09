'use client'
import Image from "next/image";
import { useState } from "react";
import ExpirationPopup from "./ExpirationPopup";


const TermsExpiredBuyer = ({ imageSrc, heading, description, buttonOneText, buttonTwoText, onButtonOneClick, onButtonTwoClick }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  return (
    <div className="flex flex-col items-center w-full max-w-[100%] mx-auto bg-white p-[50px] rounded-lg shadow-md text-center">
    {/* Dynamic Image Box */}
    <div className="w-30 h-18 ">
        <Image src={imageSrc} alt="Icon" width={194} height={194} className="rounded-full" />
    </div>
    
    {/* Dynamic Heading */}
    <h2 className="text-xl font-semibold text-gray-800">{heading}</h2>
    
    {/* Dynamic Description */}
    <p className="text-gray-600 mt-2 text-sm">
        {description}
    </p>
    
    {/* Dynamic Buttons */}
    <div className="flex gap-10 mt-4">
        <button className="text-dark-slate-blue font-bold text-sm" onClick={onButtonOneClick}>{buttonOneText}</button>
        <button className="text-dark-slate-blue font-bold text-sm" onClick={() => setIsPopupOpen(true)}>{buttonTwoText}</button>
    </div>
    <ExpirationPopup isOpen={isPopupOpen} onClose={() => setIsPopupOpen(false)} />
</div>
    
  )
}

export default TermsExpiredBuyer