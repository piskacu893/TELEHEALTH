// src/components/AncDeteksiChart.jsx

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
  labels: ['1', '2', '3', '4', '5', '6', '7', '8'],
  datasets: [
    {
      label: 'Jumlah Kunjungan ANC',
      data: [650, 750, 900, 600, 700, 800, 750, 850], // Data dummy (biru)
      borderColor: '#42a5f5',
      backgroundColor: '#42a5f5',
      tension: 0.1,
      pointBackgroundColor: '#42a5f5',
      pointBorderColor: '#fff',
      pointRadius: 5,
      pointHoverRadius: 7,
    },
    {
      label: 'Deteksi IUGR',
      data: [200, 250, 220, 100, 300, 280, 400, 350], // Data dummy (kuning/orange)
      borderColor: '#FFCA28',
      backgroundColor: '#FFCA28',
      tension: 0.1,
      pointBackgroundColor: '#FFCA28',
      pointBorderColor: '#fff',
      pointRadius: 5,
      pointHoverRadius: 7,
    },
  ],
};

// Opsi untuk chart
const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  scales: {
    y: {
      beginAtZero: true,
      max: 1000, // Sesuai desain
      grid: {
        drawBorder: false,
      },
      ticks: {
        stepSize: 250,
      }
    },
    x: {
      title: {
        display: true,
        text: 'Tingkat Deteksi (%)', // Sesuai desain (walaupun labelnya 1-8)
      },
      grid: {
        display: false,
      },
    },
  },
  plugins: {
    legend: {
      display: false, // Sembunyikan legenda
    },
    tooltip: {
      enabled: true,
    },
  },
};

function AncDeteksiChart() {
  return (
    <div style={{ height: '350px' }}> {/* Beri tinggi agar chart terlihat */}
      <Line options={chartOptions} data={chartData} />
    </div>
  );
}

export default AncDeteksiChart;