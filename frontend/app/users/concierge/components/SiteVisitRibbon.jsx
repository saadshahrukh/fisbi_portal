import React from "react";
import { useRouter, useSearchParams } from "next/navigation";

import {
  AiOutlineEdit,
  AiOutlinePlus,
  AiOutlineSync,
  AiOutlineDelete,
  AiOutlineSave,
  AiOutlineCheck,
  AiOutlineArrowLeft,
} from "react-icons/ai";
import styles from "@/app/styles/styles";

const SiteVisitRibbon = ({
  onSave,
  onRefresh,
  onDelete,
  setShowAlertPopup,
  alertType,
  setAlertType,
  isEditable,
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isNew = searchParams.get("id") === "new";

  const renderButtons = () => {
    if (isNew) {
      return (
        <button
          onClick={() => onSave(true)}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlineCheck size={20} />
          <span>Submit</span>
        </button>
      );
    }

    if (isEditable) {
      return (
        <button
          onClick={() => onSave(false)}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlineSave size={20} />
          <span>Save</span>
        </button>
      );
    }

    return (
      <>
        <button
          onClick={() => {
            setAlertType("edit");
            setShowAlertPopup(true);
          }}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlineEdit size={20} />
          <span>Edit</span>
        </button>

        <button
          onClick={onRefresh}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlineSync size={20} />
          <span>Refresh</span>
        </button>

        <button
          onClick={onDelete}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlineDelete size={20} />
          <span>Delete</span>
        </button>

        <button
          onClick={() => router.push("/users/concierge/site-visit?id=new")}
          className={`flex items-center gap-2 text-gray hover:text-dark-slate-blue ${styles.labelText}`}
        >
          <AiOutlinePlus size={20} />
          <span>New</span>
        </button>
      </>
    );
  };

  return (
    <div className="relative bg-white p-5 rounded-lg shadow flex items-center justify-start gap-5">
      <button
        onClick={() => router.back()}
        className={`flex items-center text-gray hover:text-dark-slate-blue ${styles.labelText}`}
      >
        <AiOutlineArrowLeft size={20} />
      </button>
      {renderButtons()}
    </div>
  );
};

export default SiteVisitRibbon;
