import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Bar, Doughnut } from 'react-chartjs-2'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Tooltip, Legend, Filler)

const baseFont = { family: 'Inter', size: 11 }

interface TrendChartProps {
  labels: string[]
  datasets: { label: string; data: number[]; color: string }[]
  height?: number
}

export function TrendLineChart({ labels, datasets, height = 220 }: TrendChartProps) {
  return (
    <div style={{ height }}>
      <Line
        data={{
          labels,
          datasets: datasets.map((d) => ({
            label: d.label,
            data: d.data,
            borderColor: d.color,
            backgroundColor: `${d.color}22`,
            fill: true,
            tension: 0.35,
            pointRadius: 0,
            pointHoverRadius: 4,
            borderWidth: 2,
          })),
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: datasets.length > 1, labels: { font: baseFont, boxWidth: 8, usePointStyle: true } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: baseFont } },
            y: { grid: { color: '#EEF0F6' }, ticks: { font: baseFont } },
          },
        }}
      />
    </div>
  )
}

export function TrendBarChart({ labels, datasets, height = 220 }: TrendChartProps) {
  return (
    <div style={{ height }}>
      <Bar
        data={{
          labels,
          datasets: datasets.map((d) => ({
            label: d.label,
            data: d.data,
            backgroundColor: d.color,
            borderRadius: 6,
            maxBarThickness: 26,
          })),
        }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: datasets.length > 1, labels: { font: baseFont, boxWidth: 8, usePointStyle: true } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: baseFont } },
            y: { grid: { color: '#EEF0F6' }, ticks: { font: baseFont } },
          },
        }}
      />
    </div>
  )
}

export function DonutChart({ labels, data, colors, height = 200 }: { labels: string[]; data: number[]; colors: string[]; height?: number }) {
  return (
    <div style={{ height }}>
      <Doughnut
        data={{ labels, datasets: [{ data, backgroundColor: colors, borderWidth: 0 }] }}
        options={{
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: { legend: { position: 'bottom', labels: { font: baseFont, boxWidth: 8, usePointStyle: true, padding: 14 } } },
        }}
      />
    </div>
  )
}
