import { useEffect, useState } from "react";
import BarChart from "./BarChart";
import Service from "@/app/lib/services/api.services";

export default function OverdueTasksbyIssueAge() {
  const [labels, setLabels] = useState([]);
  const [dataset, setDataset] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const services = new Service();
        const result = await services.get("concierge/overdue-tasks");
        if (result?.data && Array.isArray(result.data)) {
         
          setLabels(result.data.map((item) =>
            item.days === 1
              ? "1 Day"
              : `${item.days} Days`
          ));
          setDataset(result.data.map((item) => item.issues));
        } else {
          setLabels([]);
          setDataset([]);
        }
      } catch (error) {
        setLabels([]);
        setDataset([]);
        console.error("Error fetching overdue tasks:", error);
      }
    };

    fetchData();
  }, []);

  return (
    <div className="w-full h-full">
      <BarChart
        labels={labels}
        dataset={dataset}
      />
    </div>
  );
}
