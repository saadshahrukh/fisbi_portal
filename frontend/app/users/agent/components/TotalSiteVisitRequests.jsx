import React, { useState, useEffect } from "react";
import BarChart from "./BarChart";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const viewOptions = [
  { label: "Weekly", value: "weekly" },
  { label: "Monthly", value: "monthly" },
  { label: "Yearly", value: "yearly" },
];

export default function TotalSiteVisitRequests() {
  const [view, setView] = useState("monthly");
  const [labels, setLabels] = useState([]);
  const [datasets, setDatasets] = useState([
    { label: "Responded", data: [], backgroundColor: "rgb(51, 54, 140)" },
    { label: "Pending", data: [], backgroundColor: "rgb(199, 214, 254)" },
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchChartData = async () => {
      setLoading(true);
      try {
        const res = await services.get(`agent/site-visit-requests?view=${view}`);
        if (res && Array.isArray(res.data)) {
          setLabels(res.data.map(item => item.label));
          setDatasets([
            {
              label: "Responded",
              data: res.data.map(item => item.responded),
              backgroundColor: "rgb(51, 54, 140)",
            },
            {
              label: "Pending",
              data: res.data.map(item => item.pending),
              backgroundColor: "rgb(199, 214, 254)",
            },
          ]);
        }
      } catch (err) {
        setLabels([]);
        setDatasets([
          { label: "Responded", data: [], backgroundColor: "rgb(51, 54, 140)" },
          { label: "Pending", data: [], backgroundColor: "rgb(199, 214, 254)" },
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchChartData();
  }, [view]);

  return (
    <div className="w-full h-full p-4 bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm text-gray-800">
          Total Site Visit Requests
        </span>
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
         
          <span className="flex items-center gap-4 ml-1">
            {/* <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgb(51,54,140)" }}></span>
              <span className="text-xs text-gray-700 font-medium">Responded</span>
            </span> */}
            {/* <span className="flex items-center gap-1">
              <span className="inline-block w-3 h-3 rounded-full" style={{ background: "rgb(199,214,254)" }}></span>
              <span className="text-xs text-gray-700 font-medium">Pending</span>
            </span> */}
          </span>
        </div>
      </div>
      <div className="h-48">
        {loading ? (
          <div className="flex items-center justify-center h-full text-xs text-gray-400">Loading...</div>
        ) : (
          <BarChart labels={labels} datasets={datasets} />
        )}
      </div>
    </div>
  );
}
