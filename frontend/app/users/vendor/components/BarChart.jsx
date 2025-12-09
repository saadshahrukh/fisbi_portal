import Chart from "chart.js/auto";
import { useRef, useEffect } from "react";

export default function BarChart({ labels, datasets }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      if (chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }

      const context = chartRef.current.getContext("2d");

      const newChart = new Chart(context, {
        type: "bar",
        data: {
          labels: labels,
          datasets: datasets.map((dataset, index) => ({
            label: dataset.label,
            data: dataset.data,
            backgroundColor: dataset.backgroundColor,
            borderRadius: 5,
          })),
        },
        options: getChartOptions(),
      });

      chartRef.current.chart = newChart;
    }

    return () => {
      if (chartRef.current && chartRef.current.chart) {
        chartRef.current.chart.destroy();
      }
    };
  }, [labels, datasets]);

  return <canvas ref={chartRef} className="w-full h-full"></canvas>;
}

function getChartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: {
            family: "Poppins",
            size: 14,
          },
        },
      },
      tooltip: {
        bodyFont: {
          family: "Poppins",
          size: 14,
        },
        callbacks: {
          label: (context) => {
            return `${context.dataset.label}: ${context.raw}`;
          },
        },
      },
    },
    scales: {
      x: {
        stacked: true,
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
        stacked: true,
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
  };
}
