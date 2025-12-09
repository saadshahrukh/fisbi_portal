import LeadSourceBreakdown from "./LeadSourceBreakdown";
import MostViewedProperty from "./MostViewedProperty";
import LineChart from "./LineChart"
import GeographicOriginofInterestedBuyers from "./GeographicOriginofInterestedBuyers";
import styles from "@/app/styles/styles";

export default function Charts() {

    return (
        <div className="flex flex-col gap-5">

            <div className="flex flex-row gap-5">
                {/* Average Time to Close by Seller */}
                <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-3/5">
                    <h4 className={`${styles.heading5} text-gray`}>Average Time to Close by Seller</h4>
                    <div className="w-full h-72">
                        <LineChart />
                    </div>

                </div>

                {/* Geographic Origin of Interested Buyers */}
                <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-2/5">
                    <h4 className={`${styles.heading5} text-gray`}>Geographic Origin of Interested Buyers</h4>
                    <div className="h-60 w-full">
                        <GeographicOriginofInterestedBuyers />
                    </div>
                </div>
            </div>

            {/* BarChart Section */}

            <div className="flex flex-row gap-5">
                {/* Most Viewed Property */}
                <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-3/5">
                    <div className="flex flex-col gap-1">
                        <h4 className={`${styles.heading5} text-gray`}>Most Viewed Property</h4>
                    </div>
                    <div className="h-72 w-full">
                        <MostViewedProperty />
                    </div>
                </div>

                {/* Lead Source Breakdown */}
                <div className="flex flex-col gap-5 p-5 bg-white rounded-md w-full md:w-2/5">
                    <div className="flex flex-col gap-1">
                        <h4 className={`${styles.heading5} text-gray`}>Lead Source Breakdown</h4>
                    </div>
                    <div className="h-72 w-full">
                        <LeadSourceBreakdown />
                    </div>
                </div>
            </div>
        </div>
    );
}
