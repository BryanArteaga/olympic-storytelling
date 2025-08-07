'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Plot from 'react-plotly.js'

interface SportPopularityProps {
  data: Record<string, number>
}

export default function SportPopularity({ data }: SportPopularityProps) {
  const [chartData, setChartData] = useState<any>(null)
  const [range, setRange] = useState([0, 10])
  const ref = useRef(null)
  const isInView = useInView(ref, { once: false, amount: 0.1 })

  useEffect(() => {
    if (!isInView || !data) return

    const sortedSports = Object.entries(data)
      .sort(([, a]: [string, number], [, b]: [string, number]) => b - a)
      .slice(range[0], range[1])

    setChartData({
      data: [
        {
          y: sortedSports.map(([sport]) => sport),
          x: sortedSports.map(([, count]) => count),
          type: 'bar',
          orientation: 'h',
          marker: { color: '#3B82F6' },
        },
      ],
      layout: {
        title: { text: `Deportes Más Laureados`, font: { size: 20, color: 'white' } },
        xaxis: { title: 'Número de Medallas', color: 'white', tickfont: { size: 12 } },
        yaxis: { title: 'Deporte', color: 'white', tickfont: { size: 12 } },
        plot_bgcolor: 'transparent',
        paper_bgcolor: 'transparent',
        font: { color: 'white', size: 12 },
        legend: { font: { color: 'white', size: 10 } },
        margin: { l: 100, r: 50, t: 80, b: 80 },
        autosize: true,
      },
      config: { responsive: true, displayModeBar: false },
    })
  }, [isInView, data, range])

  const handleRangeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const [start, end] = e.target.value.split('-').map(Number)
    setRange([start, end])
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="bg-slate-600/50 backdrop-blur-sm rounded-xl p-4 sm:p-6"
    >
      <div className="mb-4 flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
        <label className="text-white text-sm sm:text-base">Explorar Deportes:</label>
        <select
          onChange={handleRangeChange}
          className="bg-slate-700 text-white p-2 rounded text-sm sm:text-base"
        >
          <option value="0-10">Top 1-10</option>
          <option value="10-20">Top 11-20</option>
          <option value="20-30">Top 21-30</option>
        </select>
      </div>
      <div className="w-full max-w-full overflow-x-auto">
        <Plot
          data={chartData?.data}
          layout={chartData?.layout}
          config={chartData?.config}
          className="w-full h-64 sm:h-80 md:h-96 lg:h-[600px]"
        />
      </div>
    </motion.div>
  )
}