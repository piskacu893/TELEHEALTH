// src/components/TfuChart.jsx (Support Riwayat Kunjungan)

import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Props sekarang menerima Array (List), bukan angka tunggal
function TfuChart({ labels, dataPasien, dataStandar }) {
  
  const data = {
    labels: labels, // Contoh: ['Kunjungan 1', 'Kunjungan 2']
    datasets: [
      {
        label: 'TFU Pasien (cm)',
        data: dataPasien, // Contoh: [24, 28]
        backgroundColor: '#42a5f5', // Biru
        borderRadius: 6,
        barPercentage: 0.6,
        categoryPercentage: 0.8,
      },
      {
        label: 'Standar KIA (cm)',
        data: dataStandar, // Contoh: [24, 29]
        backgroundColor: '#ef5350', // Merah
        borderRadius: 6,
        barPercentage: 0.6,
        categoryPercentage: 0.8,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: {
        beginAtZero: true,
        // Agar grafik tidak terlalu mepet atas, kita tambah sedikit buffer
        max: Math.max(...dataPasien, ...dataStandar) + 5, 
        title: {
          display: true,
          text: 'Tinggi Fundus (cm)'
        }
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
    plugins: {
      legend: {
        position: 'top',
      },
      tooltip: {
        enabled: true,
        callbacks: {
            label: function(context) {
                return `${context.dataset.label}: ${context.raw} cm`;
            }
        }
      },
    },
  };

  return (
    <div style={{ height: '300px', width: '100%' }}> 
      <Bar options={options} data={data} />
    </div>
  );
}

export default TfuChart;