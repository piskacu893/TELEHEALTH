// src/components/JaninGrowthChart.jsx

import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Daftarkan semua modul
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

// Data Dummy untuk chart
const chartData = {
  labels: ['1', '2', '3', '4', '5', '6', '7'],
  datasets: [
    {
      label: 'EFW (grams)',
      data: [300, 450, 700, 1000, 1500, 2000, 2500], // Data dummy
      borderColor: '#42a5f5',
      backgroundColor: 'rgba(66, 165, 245, 0.1)',
      fill: false,
      tension: 0.3,
      pointRadius: 5,
    },
  ],
};

// Opsi untuk chart
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      title: {
        display: true,
        text: 'EFW (grams)',
      },
      beginAtZero: true,
    },
    x: {
      title: {
        display: true,
        text: 'Usia Kehamilan (minggu)',
      },
      grid: {
        display: false,
      },
    },
  },
  plugins: {
    legend: {
      display: false,
    },
    tooltip: {
      enabled: true,
    },
  },
};

function JaninGrowthChart() {
  return (
    <div style={{ height: '200px' }}> {/* Beri tinggi agar chart terlihat */}
      <Line options={chartOptions} data={chartData} />
    </div>
  );
}

export default JaninGrowthChart;