// ExpirationPopup.jsx
import React from "react";
import { IoCloseOutline } from "react-icons/io5";
const ExpirationPopup = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-10 rounded-lg w-[550px] text-left ">
        <div className="flex justify-between ">
          <h1 className="text-[30px] font-bold text-dark-slate-blue-900">Set New Expiration Period</h1>
          <button  onClick={onClose} className="text-gray-800 "><IoCloseOutline size={25} /></button>
        </div>
        <p className="text-gray-800 font-[500] text-[16px] mt-7">LOI-to-Contract Expiration Period</p>
        <input
          type="number"
          placeholder="Number of Business Days"
          className="w-full mt-3 p-[10px] border-[1.5px] rounded-[10px] text-gray-400 border-gray-200"
        />
        <button className="mt-7 bg-dark-slate-blue-900 text-white py-2 px-4 rounded-lg w-[40%]">Submit</button>
      </div>
    </div>
  );
};

export default ExpirationPopup;