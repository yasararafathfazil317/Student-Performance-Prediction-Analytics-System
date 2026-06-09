import React from 'react';
import { Bar, Scatter, Line } from 'react-chartjs-2';
import { BarChart2, TrendingUp, Compass } from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const Analytics = () => {
  // Mock data representing Attendance vs CGPA Scatter Plot
  const scatterData = {
    datasets: [
      {
        label: 'Students',
        data: [
          { x: 92, y: 8.8 }, { x: 75, y: 7.2 }, { x: 80, y: 7.5 }, { x: 65, y: 5.4 },
          { x: 95, y: 9.2 }, { x: 55, y: 4.2 }, { x: 78, y: 6.9 }, { x: 88, y: 8.1 },
          { x: 70, y: 6.0 }, { x: 82, y: 7.9 }, { x: 60, y: 4.8 }, { x: 99, y: 9.8 },
          { x: 84, y: 8.0 }, { x: 73, y: 6.8 }, { x: 90, y: 8.9 }, { x: 77, y: 7.4 }
        ],
        backgroundColor: '#4cd7f6',
        pointRadius: 6,
        pointHoverRadius: 8
      }
    ]
  };

  const scatterOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#171f33',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      x: {
        title: { display: true, text: 'Attendance (%)', color: '#c3c6d7', font: { family: 'Geist' } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      },
      y: {
        title: { display: true, text: 'CGPA', color: '#c3c6d7', font: { family: 'Geist' } },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      }
    }
  };

  // Mock data representing Study Hours vs CGPA
  const lineData = {
    labels: ['1-2 hrs', '3-4 hrs', '5-6 hrs', '7-8 hrs', '9-10 hrs'],
    datasets: [
      {
        label: 'Average Predicted CGPA',
        data: [4.8, 6.2, 7.8, 8.9, 9.6],
        borderColor: '#b4c5ff',
        backgroundColor: 'rgba(180, 197, 255, 0.1)',
        tension: 0.3,
        fill: true,
        borderWidth: 3,
        pointBackgroundColor: '#0b1326',
        pointBorderColor: '#b4c5ff',
        pointRadius: 5
      }
    ]
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      }
    }
  };

  // Mock data representing Department Performance
  const barData = {
    labels: ['Computer Science', 'Electronics', 'Mechanical', 'Civil', 'Information Tech'],
    datasets: [
      {
        label: 'Average Attendance (%)',
        data: [84.2, 78.5, 75.1, 72.8, 81.9],
        backgroundColor: 'rgba(76, 215, 246, 0.4)',
        borderColor: '#4cd7f6',
        borderWidth: 1.5,
        borderRadius: 6
      },
      {
        label: 'Average CGPA (Scaled x10)',
        data: [78.0, 72.0, 68.0, 64.0, 75.0],
        backgroundColor: 'rgba(180, 197, 255, 0.4)',
        borderColor: '#b4c5ff',
        borderWidth: 1.5,
        borderRadius: 6
      }
    ]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#c3c6d7', font: { family: 'Geist', size: 12 } }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#c3c6d7', font: { family: 'Geist' } }
      }
    }
  };

  return (
    <div className="analytics-root">
      <h2 className="text-2xl font-bold mb-8" style={{display: 'flex', alignItems: 'center', gap: '8px'}}>
        <Compass size={28} className="text-primary" /> Predictive Insights & Analytics
      </h2>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem'}}>
        {/* Scatter Plot */}
        <div className="glass-card" style={{minHeight: '350px', display: 'flex', flexDirection: 'column'}}>
          <h3 className="text-lg mb-4" style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
            <TrendingUp size={18} className="text-secondary" /> Attendance vs CGPA Correlation
          </h3>
          <div style={{flexGrow: 1, position: 'relative', height: '260px'}}>
            <Scatter data={scatterData} options={scatterOptions} />
          </div>
        </div>

        {/* Study Hours Trend */}
        <div className="glass-card" style={{minHeight: '350px', display: 'flex', flexDirection: 'column'}}>
          <h3 className="text-lg mb-4" style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
            <TrendingUp size={18} className="text-primary" /> Study Hours vs CGPA Growth Curve
          </h3>
          <div style={{flexGrow: 1, position: 'relative', height: '260px'}}>
            <Line data={lineData} options={lineOptions} />
          </div>
        </div>
      </div>

      {/* Department Performance */}
      <div className="glass-card" style={{minHeight: '380px', display: 'flex', flexDirection: 'column'}}>
        <h3 className="text-lg mb-4" style={{display: 'flex', alignItems: 'center', gap: '6px'}}>
          <BarChart2 size={18} className="text-secondary" /> Departmental Academic Comparison
        </h3>
        <div style={{flexGrow: 1, position: 'relative', height: '280px'}}>
          <Bar data={barData} options={barOptions} />
        </div>
      </div>
    </div>
  );
};

export default Analytics;
