import React from "react";
import { useRouter } from "next/navigation";
import { AiOutlineArrowLeft, AiOutlinePlus } from "react-icons/ai";
import styles from "@/app/styles/styles";

const StatusBar = () => {
  const router = useRouter();

  const handleBack = () => {
    router.back();
  };

  const handleNew = () => {
    router.push("/users/concierge/site-visit?id=new");
  };

  return (
    <div className="relative bg-white p-5 rounded-lg shadow flex items-center justify-between">
      {/* Left: Back Arrow */}
      <button
        onClick={handleBack}
        className={`flex items-center text-gray hover:text-dark-slate-blue ${styles.labelText}`}
      >
        <AiOutlineArrowLeft size={20} />
              <label className={`${styles.heading6} pl-5 `} > Site Visit Request</label>

      </button>

      {/* Right: New Button */}
      <button
        onClick={handleNew}
        className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
      >
        <AiOutlinePlus size={20} />
        <span>New</span>
      </button>
    </div>
  );
};

export default StatusBar;
