import Chart from "chart.js/auto";
import { useRef, useEffect, useState } from "react";
import Service from "@/app/lib/services/api.services"; 

export default function AverageTimetoClosebySeller() {
  const chartRef = useRef(null);
  const [data, setData] = useState({ labels: [], dataset: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const services = new Service();
        
        const result = await services.get("concierge/average-time-to-close");
        if (result?.data && Array.isArray(result.data)) {
          const labels = result.data.map((item) => `Day ${item.day}`);
          const dataset = result.data.map((item) => item.numberOfDays); 
          setData({ labels, dataset });
        } else {
          setData({ labels: [], dataset: [] });
        }
      } catch (error) {
        setData({ labels: [], dataset: [] });
        console.error("Error fetching chart data:", error);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (chartRef.current) {

      if (chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }

      const context = chartRef.current.getContext("2d");
      const gradient = context.createLinearGradient(
        0,
        0,
        0,
        chartRef.current.height
      );

      gradient.addColorStop(0, "rgba(0, 72, 167, 1)");
      gradient.addColorStop(1, "rgba(105, 162, 237, 0.2)");

      const newChart = new Chart(context, {
        type: "line",
        data: {
          labels: data.labels,
          datasets: [
            {
              label: "Number of Days to Close",
              data: data.dataset,
              backgroundColor: gradient,
              borderColor: "#33368C",
              borderWidth: 2,
              fill: true,
              tension: 0.4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              labels: {
                font: {
                  family: "Poppins",
                  size: 14,
                },
              },
              display: false,
            },
            tooltip: {
              bodyFont: {
                family: "Poppins",
                size: 14,
              },
            },
          },
          scales: {
            x: {
              type: "category",
              grid: {
                display: false,
              },
              ticks: {
                font: {
                  family: "Poppins",
                  size: 12,
                  weight: "bold",
                },
              },
            },
            y: {
              beginAtZero: true,
              grid: {
                display: true,
              },
              ticks: {
                font: {
                  family: "Poppins",
                  size: 12,
                },
              },
            },
          },
        },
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
    <div className="w-full h-full">
      <canvas ref={chartRef} className="w-full h-full"></canvas>
    </div>
  );
}
