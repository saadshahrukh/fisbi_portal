import Chart from "chart.js/auto";
import { useRef, useEffect, useState } from "react";
import Service from "@/app/lib/services/api.services";

const services = new Service();

const legendColors = ["#0052BD", "#FFB703", "#FF4444", "#90A5D4", "#43A047", "#A93226"];

export default function VisitRequestByLocation() {
  const chartRef = useRef(null);
  const [data, setData] = useState({ labels: [], dataset: [], total: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await services.get("agent/visit-requests-location");
      
        if (res && Array.isArray(res.locations)) {
          setData({
            labels: res.locations.map(item => item.label),
            dataset: res.locations.map(item => item.value),
            total: res.total, 
          });
        }
      } catch {
        setData({
          labels: [],
          dataset: [],
          total: 0,
        });
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (chartRef.current && data.labels.length > 0) {
      if (chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }

      const context = chartRef.current.getContext("2d");

      chartRef.current.chart = new Chart(context, {
        type: "doughnut",
        data: {
          labels: data.labels,
          datasets: [
            {
              label: "Info",
              data: data.dataset,
              backgroundColor: legendColors.slice(0, data.labels.length),
              borderColor: legendColors.slice(0, data.labels.length),
              borderWidth: 1,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: (tooltipItem) => {
                  return `${tooltipItem.label}: ${tooltipItem.raw}`;
                },
              },
              bodyFont: { family: "Poppins", size: 14 },
            },
            datalabels: { display: false },
          },
          elements: { arc: { borderWidth: 1 } },
        },
        plugins: [
          {
            id: "centerText",
            beforeDraw: (chart) => {
              const { width, height } = chart;
              const ctx = chart.ctx;
              ctx.save();

              ctx.font = "bold 16px Poppins";
              ctx.fillStyle = "#333";
              ctx.textAlign = "center";
              ctx.textBaseline = "middle";
              ctx.fillText("Total", width / 2, height / 2 - 10);

              ctx.font = "bold 22px Poppins";
              ctx.fillText(
                data.total !== undefined ? String(data.total) : "0",
                width / 2,
                height / 2 + 15
              );

              ctx.restore();
            },
          },
        ],
      });
    }

    return () => {
      if (chartRef.current && chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }
    };
  }, [data]);

  return (
    <div className="w-full h-full flex flex-col items-center gap-4">
      <div className="relative w-64 h-64">
        <canvas ref={chartRef}></canvas>
      </div>
      <div className="flex space-x-4">
        {data.labels.map((label, idx) => (
          <div className="flex items-center" key={label}>
            <span
              className="h-3 w-3 rounded-full"
              style={{ background: legendColors[idx % legendColors.length] }}
            ></span>
            <span className="ml-2 text-sm font-medium text-gray-600">
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
