import styles from '@/app/styles/styles';
import Chart from 'chart.js/auto';
import { useRef, useEffect, useState } from 'react';
import Service from '@/app/lib/services/api.services';


const service = new Service();
export default function GeographicOriginofInterestedBuyers() {

  const chartRef = useRef(null);
  const [data, setData] = useState({
    labels: [],
    dataset: [],
    colors: [],
    total: 0,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const services = new Service();
        const result = await services.get("concierge/closing-stage-distribution");
        if (result?.stages && Array.isArray(result.stages)) {
          setData({
            labels: result.stages.map((s) => s.name),
            dataset: result.stages.map((s) => s.value),
            colors: result.stages.map((s) => s.color),
            total: result.total ?? 0,
          });
        }
      } catch (error) {
        setData({
          labels: [],
          dataset: [],
          colors: [],
          total: 0,
        });
        console.error("Error fetching stage distribution:", error);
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

      const newChart = new Chart(context, {
        type: "doughnut",
        data: {
          labels: data.labels,
          datasets: [
            {
              label: "Info",
              data: data.dataset,
              backgroundColor: data.colors,
              borderColor: data.colors,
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
              ctx.fillText(String(data.total), width / 2, height / 2 + 15);

              ctx.restore();
            },
          },
        ],
      });

      chartRef.current.chart = newChart;
    }

    return () => {
      if (chartRef.current && chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }
    };
  }, [data]);

  return (
    <div className="w-full h-full flex flex-col items-center gap-4">
      <div className="relative w-56 h-56">
        <canvas ref={chartRef}></canvas>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {data.labels.map((label, idx) => (
          <div key={label} className="flex items-center">
            <span
              className="h-3 w-3 rounded-full"
              style={{ backgroundColor: data.colors[idx] }}
            ></span>
            <span className="ml-2 text-sm font-medium text-gray-600">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );







}
