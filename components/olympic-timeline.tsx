'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Plot from 'react-plotly.js'

interface OlympicTimelineProps {
  data: Record<number, number>;
  yearRange: number[];
}

export default function OlympicTimeline({ data, yearRange }: OlympicTimelineProps) {
  const [chartData, setChartData] = useState<any>(null)
  const [modalData, setModalData] = useState<{ year: number; event: string } | null>(null)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: false, amount: 0.1 })

  useEffect(() => {
    if (!isInView || !data) return

    const [startYear, endYear] = yearRange;
    const filteredYears = Object.keys(data)
      .map(Number)
      .filter(year => year >= startYear && year <= endYear)
      .sort((a, b) => a - b);
    const counts = filteredYears.map((year) => data[year]);
    const annotations = [
      { x: 1916, y: 0, text: 'Cancelado (I Guerra Mundial)', showarrow: true },
      { x: 1940, y: 0, text: 'Cancelado (II Guerra Mundial)', showarrow: true },
      { x: 1944, y: 0, text: 'Cancelado (II Guerra Mundial)', showarrow: true },
      { x: 1980, y: data[1980] || 0, text: 'Boicot liderado por EE.UU.', showarrow: true },
      { x: 1984, y: data[1984] || 0, text: 'Boicot liderado por URSS', showarrow: true },
    ].filter(ann => filteredYears.includes(ann.x));

    setChartData({
      data: [
        {
          x: filteredYears,
          y: counts,
          type: 'scatter',
          mode: 'lines+markers',
          marker: { color: '#3B82F6', size: 8 },
          line: { color: '#3B82F6', width: 2 },
        },
      ],
      layout: {
        title: { text: 'Hitos a Través del Tiempo', font: { size: 20, color: 'white' } },
        xaxis: { title: 'Año', color: 'white', tickfont: { size: 12 } },
        yaxis: { title: 'Número de Medallas', color: 'white', tickfont: { size: 12 } },
        plot_bgcolor: 'transparent',
        paper_bgcolor: 'transparent',
        font: { color: 'white', size: 12 },
        annotations: annotations.map((ann) => ({
          x: ann.x,
          y: ann.y,
          text: ann.text,
          showarrow: true,
          arrowcolor: 'white',
          font: { color: 'white', size: 10 },
        })),
        margin: { l: 50, r: 50, t: 80, b: 80 },
        autosize: true,
      },
      config: { responsive: true, displayModeBar: false },
    })
  }, [isInView, data, yearRange])

  const handleMarkerClick = (event: any) => {
    if (event.points && event.points[0]) {
      const year = event.points[0].x
      const annotation = chartData?.layout.annotations.find((ann: any) => ann.x === year)
      if (annotation) {
        setModalData({ year, event: annotation.text })
      }
    }
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 sm:p-6"
    >
      <div className="w-full max-w-full overflow-x-auto">
        <Plot
          data={chartData?.data}
          layout={chartData?.layout}
          config={chartData?.config}
          className="w-full h-64 sm:h-80 md:h-96 lg:h-[600px]"
          onClick={handleMarkerClick}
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
            <h3 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">{modalData.year}</h3>
            <p className="text-sm sm:text-base">{modalData.event}</p>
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