import Chart from 'chart.js/auto';
import { useRef, useEffect } from 'react';

export default function BarChart({ labels, dataset }) {
    const chartRef = useRef(null);

    useEffect(() => {
        if (chartRef.current) {
            if (chartRef.current.chart) {
                chartRef.current.chart.destroy();
            }

            const context = chartRef.current.getContext("2d");
            const gradient = context.createLinearGradient(0, 0, 0, 400);
            gradient.addColorStop(0, 'rgba(105, 162, 237)');
            gradient.addColorStop(1, 'rgba(0, 72, 167)');

            const newChart = new Chart(context, {
                type: "bar",
                data: {
                    labels: labels,
                    datasets: [{
                        data: dataset,
                        backgroundColor: gradient,
                        borderRadius: 5,
                    }]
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
    }, [labels, dataset]);

    return <canvas ref={chartRef} className="w-full h-full"></canvas>;
}

function getChartOptions() {
    return {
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
    };
}
