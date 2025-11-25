// src/components/PatientTrendChart.jsx (Fixed Infinite Height Bug)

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
  Filler,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function PatientTrendChart({ chartData }) {
  
  // Default Data
  const defaultLabels = ['1', '5', '10', '15', '20', '25', '30'];
  const defaultValues = [0, 0, 0, 0, 0, 0, 0];

  const labels = chartData ? chartData.labels : defaultLabels;
  const values = chartData ? chartData.data : defaultValues;

  const data = {
    labels: labels,
    datasets: [
      {
        label: 'Jumlah Pasien',
        data: values,
        borderColor: '#3B82F6', // Biru
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.4, // Garis melengkung
        fill: true,
        pointBackgroundColor: '#ffffff',
        pointBorderColor: '#3B82F6',
        pointBorderWidth: 2,
        pointRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false, // Ini tetap false agar lebar menyesuaikan
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#94a3b8', font: { size: 11 } }
      },
      y: {
        beginAtZero: true,
        grid: { color: '#f1f5f9', borderDash: [5, 5] },
        ticks: { color: '#94a3b8', stepSize: 1 }
      },
    },
  };

  return (
    // --- PERBAIKAN UTAMA DI SINI ---
    // Jangan gunakan height: '100%', tapi gunakan pixel pasti (misal 300px).
    // Ini akan menghentikan bug memanjang ke bawah.
    <div style={{ height: '300px', width: '100%', position: 'relative' }}>
      <Line data={data} options={options} />
    </div>
  );
}

export default PatientTrendChart;