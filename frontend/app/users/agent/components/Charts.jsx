import TotalSiteVisitRequests from "./TotalSiteVisitRequests";
import VisitRequestByLocation from "./VisitRequestByLocation";
import styles from "@/app/styles/styles";

export default function Charts() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-row gap-5">
        {/* Total Site Visit Requests */}
        <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-3/5">
          <h4 className={`${styles.heading5} text-gray`}>
            Total Site Visit Requests
          </h4>
          <div className="h-72 w-full">
            <TotalSiteVisitRequests />
          </div>
        </div>

        {/* Visit Requests by Location */}
        <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-2/5">
          <h4 className={`${styles.heading5} text-gray`}>
            Visit Requests by Location
          </h4>
          <div className="h-60 w-full">
            <VisitRequestByLocation />
          </div>
        </div>
      </div>
    </div>
  );
}
