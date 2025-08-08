'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Plot from 'react-plotly.js'

interface CountryData {
  Gold: number;
  Silver: number;
  Bronze: number;
  total: number;
}

interface CountryDominanceProps {
  data: Record<string, CountryData>;
  selectedMedals: string[];
}

export default function CountryDominance({ data, selectedMedals }: CountryDominanceProps) {
  const [chartData, setChartData] = useState<any>(null)
  const [modalData, setModalData] = useState<{ country: string; details: CountryData } | null>(null)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: false, amount: 0.1 })

  useEffect(() => {
    if (!isInView || !data) return

    const sortedCountries = Object.entries(data)
      .sort(([, a]: [string, CountryData], [, b]: [string, CountryData]) => b.total - a.total)
      .slice(0, 15)

    const countries = sortedCountries.map(([country]) => country)
    const chartDataArray = [];

    if (selectedMedals.includes('Gold')) {
      chartDataArray.push({
        x: countries,
        y: sortedCountries.map(([, d]) => d.Gold),
        name: 'Oro',
        type: 'bar',
        marker: { color: '#FFD700' },
      });
    }
    if (selectedMedals.includes('Silver')) {
      chartDataArray.push({
        x: countries,
        y: sortedCountries.map(([, d]) => d.Silver),
        name: 'Plata',
        type: 'bar',
        marker: { color: '#C0C0C0' },
      });
    }
    if (selectedMedals.includes('Bronze')) {
      chartDataArray.push({
        x: countries,
        y: sortedCountries.map(([, d]) => d.Bronze),
        name: 'Bronce',
        type: 'bar',
        marker: { color: '#CD7F32' },
      });
    }

    setChartData({
      data: chartDataArray,
      layout: {
        title: { text: 'Naciones Líderes del Medallero', font: { size: 20, color: 'white' } },
        xaxis: { title: 'País', color: 'white', tickfont: { size: 12 }, tickangle: -45 },
        yaxis: { title: 'Número de Medallas', color: 'white', tickfont: { size: 12 } },
        barmode: 'stack',
        plot_bgcolor: 'transparent',
        paper_bgcolor: 'transparent',
        font: { color: 'white', size: 12 },
        legend: { font: { color: 'white', size: 10 }, x: 0.5, xanchor: 'center', y: -0.2, orientation: 'h' },
        margin: { l: 50, r: 50, t: 80, b: 80 },
        autosize: true,
      },
      config: { responsive: true, displayModeBar: false },
    })
  }, [isInView, data, selectedMedals])

  const handleBarClick = (event: any) => {
    if (event.points && event.points[0]) {
      const country = event.points[0].x
      setModalData({ country, details: data[country] })
    }
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="bg-slate-700/50 backdrop-blur-sm rounded-xl p-4 sm:p-6"
    >
      <div className="w-full max-w-full overflow-x-auto">
        <Plot
          data={chartData?.data}
          layout={chartData?.layout}
          config={chartData?.config}
          className="w-full h-64 sm:h-80 md:h-96 lg:h-[600px]"
          onClick={handleBarClick}
        />
      </div>
      {modalData && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
        >
          <div className="bg-slate-800 p-4 sm:p-6 rounded-lg text-white max-w-sm sm:max-w-md">
            <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{modalData.country}</h3>
            <p className="text-sm sm:text-base">Oro: {modalData.details.Gold}</p>
            <p className="text-sm sm:text-base">Plata: {modalData.details.Silver}</p>
            <p className="text-sm sm:text-base">Bronce: {modalData.details.Bronze}</p>
            <p className="text-sm sm:text-base">Total: {modalData.details.total}</p>
            <button
              className="mt-3 sm:mt-4 bg-blue-500 text-white px-3 py-1 sm:px-4 sm:py-2 rounded hover:bg-blue-600 text-sm sm:text-base"
              onClick={() => setModalData(null)}
            >
              Cerrar
            </button>
          </div>
        </motion.div>
      )}
    </motion.div>
  )
}