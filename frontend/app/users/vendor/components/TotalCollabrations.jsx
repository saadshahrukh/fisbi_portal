import BarChart from "./BarChart";
import Service from "@/app/lib/services/api.services";
import React, { useState, useEffect } from "react";


const services = new Service()
const viewOptions = [
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

export default function TotalCollabrations() {

   const [view, setView] = useState("monthly");
  const [labels, setLabels] = useState([]);
  const [datasets, setDatasets] = useState([
    { label: "Completed", data: [], backgroundColor: "rgb(51, 54, 140)" },
    { label: "Ongoing", data: [], backgroundColor: "rgb(199, 214, 254)" },
  ]);
  const [loading, setLoading] = useState(false); 
  
   useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const res = await services.get(`/vendor/total-collaborations?view=${view}`);
        if (res && Array.isArray(res.data)) {
          setLabels(res.data.map(item => item.label));
          setDatasets([
            {
              label: "Completed",
              data: res.data.map(item => item.completed),
              backgroundColor: "rgb(51, 54, 140)",
            },
            {
              label: "Ongoing",
              data: res.data.map(item => item.ongoing),
              backgroundColor: "rgb(199, 214, 254)",
            },
          ]);
        }
      } catch (err) {
        setLabels([]);
        setDatasets([
          { label: "Completed", data: [], backgroundColor: "rgb(51, 54, 140)" },
          { label: "Ongoing", data: [], backgroundColor: "rgb(199, 214, 254)" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, [view]);

  return (
     <div className="w-full h-full p-8  bg-white rounded-xl shadow-sm ">
      <div className="flex items-center justify-between mb-3">
        
        <div className="flex items-center space-x-4">
          <select
            className="border border-gray-200 bg-[#f7f7fb] rounded px-3 py-1 text-xs font-semibold focus:outline-none transition"
            value={view}
            onChange={e => setView(e.target.value)}
            style={{ minWidth: 90 }}
          >
            {viewOptions.map(option => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
         
          
        </div>
      </div>
      <div className="h-full">
        {loading ? (
          <div className="flex items-center justify-center h-full text-xs text-gray-400">Loading...</div>
        ) : (
          <BarChart labels={labels} datasets={datasets} />
        )}
      </div>
    </div>
  );
}
