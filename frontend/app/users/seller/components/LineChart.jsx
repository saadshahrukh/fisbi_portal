import Chart from 'chart.js/auto';
import { useRef, useEffect, useState } from 'react';
import Service from '@/app/lib/services/api.services';

export default function LineChart() {
    const chartRef = useRef(null);
    const [data, setData] = useState({ labels: [], dataset: [] });

    useEffect(() => {
       
        const fetchData = async () => {
      try {
        const services = new Service();
        
        const result = await services.get("/user/average-time-to-close");
        if (result?.data && Array.isArray(result.data)) {
          const labels = result.data.map((item) => `Day ${item.day}`);
          const dataset = result.data.map((item) => item.numberOfDays); 
                    const closing = result.data.map((item) => item.numberOfClosings); 

          setData({ labels, dataset , closing });
        } else {
          setData({ labels: [], dataset: []  , closing : []});
        }
      } catch (error) {
        setData({ labels: [], dataset: []  ,closing : []});
        console.error("Error fetching chart data:", error);
      }
    };

    fetchData();

    }, []);

    useEffect(() => {
        if (chartRef.current) {
            // Destroy the existing chart if it exists
            if (chartRef.current.chart) {
                chartRef.current.chart.destroy();
            }

            const context = chartRef.current.getContext("2d");

            // Create a gradient for the line color
            const gradient = context.createLinearGradient(0, 0, 0, chartRef.current.height); // Use chart height for gradient

            // Define the reversed gradient colors
            gradient.addColorStop(0, 'rgba(0, 72, 167, 1)'); // Start color with full opacity
            gradient.addColorStop(1, 'rgba(105, 162, 237, 0.2)'); // End color with transparency


            // Initialize the new chart
            const newChart = new Chart(context, {
                type: "line",
                data: {
                    labels: data.labels,
                    datasets: [{
                        data: data.dataset,
                        backgroundColor: gradient,
                        borderColor: "#888888",
                        borderWidth: 2,
                        fill: true, // Fill area under the line
                        tension: 0.4 // Smooth line with bezier curves
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                font: {
                                    family: 'Poppins',
                                    size: 14,
                                }
                            },
                            display: false
                        },
                        tooltip: {
                            bodyFont: {
                                family: 'Poppins',
                                size: 14,
                            }
                        }
                    },
                    scales: {
                        x: {
                            type: "category",
                            grid: {
                                display: false
                            },
                            ticks: {
                                font: {
                                    family: 'Poppins',
                                    size: 12,
                                    weight: 'bold'
                                }
                            }
                        },
                        y: {
                            beginAtZero: true,
                            grid: {
                                display: true
                            },
                            ticks: {
                                font: {
                                    family: 'Poppins',
                                    size: 12,
                                }
                            }
                        }
                    }
                }
            });

            // Save the chart instance in the ref
            chartRef.current.chart = newChart;
        }

        // Cleanup on unmount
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
