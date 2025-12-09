import OverdueTasksbyIssueAge from "./OverdueTasksbyIssueAge";
import AverageTimetoClosebySeller from "./AverageTimetoClosebySeller";
import ClosingProcessStageDistribution from "./ClosingProcessStageDistribution";
import styles from "@/app/styles/styles";

export default function Charts() {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-row gap-5">
        {/* Average Time to Close by Seller */}
        <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-3/5">
          <h4 className={`${styles.heading5} text-gray`}>
            Average Time to Close by Seller
          </h4>
          <div className="w-full h-72">
            <AverageTimetoClosebySeller />
          </div>
        </div>

        {/* Geographic Origin of Interested Buyers */}
        <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-2/5">
          <h4 className={`${styles.heading5} text-gray`}>
            Closing Process Stage Distribution
          </h4>
          <div className="h-60 w-full">
            {/* piechart */}
            <ClosingProcessStageDistribution />    
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full">
        <div className="flex flex-col gap-1">
          <h4 className={`${styles.heading5} text-gray`}>
            Overdue Tasks by Issue Age
          </h4>
        </div>
        <div className="h-72 w-full">
          {/* barchart fullwidth */}
          <OverdueTasksbyIssueAge />
        </div>
      </div>
    </div>
  );
}
