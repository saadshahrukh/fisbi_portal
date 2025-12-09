import TotalCollabrations from "./TotalCollabrations";

import styles from "@/app/styles/styles";

export default function Charts() {
  return (
    <div className="flex flex-col gap-5">
      {/* Total Collabrations */}
      <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full">
        <h4 className={`${styles.heading5} text-gray`}>Total Collabrations</h4>
        <div className="h-[24rem] w-full">
          <TotalCollabrations />
        </div>
      </div>
    </div>
  );
}
