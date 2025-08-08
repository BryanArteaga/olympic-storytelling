'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import Plot from 'react-plotly.js'

interface GenderData {
  Male: number
  Female: number
  Mixed: number
  total: number
}

interface GenderEvolutionProps {
  data: Record<number, GenderData>;
  highlightYear: string | null; // Prop para el año resaltado
  onHighlightYearChange: (year: string) => void; // Función para actualizar el año resaltado
}

export default function GenderEvolution({ data, highlightYear, onHighlightYearChange }: GenderEvolutionProps) {
  const [chartData, setChartData] = useState<any>(null);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: false, amount: 0.05 });
  const [isInitialRender, setIsInitialRender] = useState(true);

  useEffect(() => {
    console.log('Estado de visibilidad:', { isInView, dataKeys: Object.keys(data).length });
    if (!data || Object.keys(data).length === 0) {
      console.log('No se renderiza el gráfico: datos vacíos', { data });
      return;
    }

    const renderChart = () => {
      console.log('Procesando datos para el gráfico:', { isInView, isInitialRender });
      const years = Object.keys(data).map(Number).sort((a, b) => a - b);
      const maleData = years.map((year) => data[year].Male || 0);
      const femaleData = years.map((year) => data[year].Female || 0);
      const femalePercentage = years.map((year) =>
        data[year].total > 0 ? (data[year].Female / data[year].total) * 100 : 0
      );

      setChartData({
        data: [
          {
            x: years,
            y: maleData,
            name: 'Eventos Masculinos',
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#3B82F6', width: 3 },
            marker: { size: 6 },
          },
          {
            x: years,
            y: femaleData,
            name: 'Eventos Femeninos',
            type: 'scatter',
            mode: 'lines+markers',
            line: { color: '#EC4899', width: 3 },
            marker: { size: 6 },
          },
          {
            x: years,
            y: femalePercentage,
            name: '% Eventos Femeninos',
            type: 'scatter',
            mode: 'lines+markers',
            yaxis: 'y2',
            line: { color: '#10B981', width: 3, dash: 'dash' },
            marker: { size: 6, color: '#10B981' },
          },
          ...(highlightYear ? [{
            x: [parseInt(highlightYear)],
            y: [femalePercentage[years.indexOf(parseInt(highlightYear))] || 0],
            name: 'Resaltado',
            type: 'scatter',
            mode: 'markers',
            marker: { size: 10, color: 'red', symbol: 'diamond' },
          }] : []),
        ],
        layout: {
          title: {
            text: 'El Camino hacia la Paridad',
            font: { size: 20, color: 'white', family: 'Arial, sans-serif' },
          },
          xaxis: { title: 'Año', color: 'white', tickfont: { size: 12 } },
          yaxis: { title: 'Número de Medallistas', color: 'white', tickfont: { size: 12 } },
          yaxis2: {
            title: '% Eventos Femeninos',
            color: 'white',
            overlaying: 'y',
            side: 'right',
            range: [0, 100],
            tickfont: { size: 12 },
          },
          plot_bgcolor: 'transparent',
          paper_bgcolor: 'transparent',
          font: { color: 'white', size: 12 },
          legend: { font: { color: 'white', size: 10 }, x: 0.5, xanchor: 'center', y: -0.2, orientation: 'h' },
          margin: { l: 50, r: 50, t: 80, b: 80 },
          autosize: true,
        },
        config: { responsive: true, displayModeBar: false },
      });

      console.log('Gráfico configurado:', { years, maleData, femaleData, femalePercentage, highlightYear });
    };

    if (isInView || isInitialRender) {
      renderChart();
      if (isInitialRender) {
        setIsInitialRender(false);
      }
    }

    const timer = setTimeout(() => {
      if (!chartData && !isInView) {
        console.log('Forzando renderización inicial del gráfico');
        renderChart();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [isInView, data, isInitialRender, chartData, highlightYear]);

  if (!chartData) {
    return (
      <div className="flex flex-col items-center justify-center h-64 sm:h-80 md:h-96">
        <div className="animate-spin rounded-full h-16 w-16 sm:h-24 sm:w-24 md:h-32 md:w-32 border-b-2 border-pink-500"></div>
        <p className="text-white mt-4 text-sm sm:text-base">Cargando el camino hacia la igualdad...</p>
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8 }}
      className="bg-slate-600/50 backdrop-blur-sm rounded-xl p-4 sm:p-6"
    >
      <div className="w-full max-w-full overflow-x-auto">
        <Plot
          data={chartData.data}
          layout={chartData.layout}
          config={chartData.config}
          className="w-full h-64 sm:h-80 md:h-96 lg:h-[600px]"
        />
      </div>

      <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        <div
          className={`bg-pink-600/20 rounded-lg p-4 sm:p-6 text-center ${highlightYear === '1896' ? 'bg-opacity-50' : 'hover:bg-opacity-30'}`}
          onClick={() => onHighlightYearChange('1896')}
        >
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-pink-400">0%</h3>
          <p className="text-white font-semibold text-sm sm:text-base">Mujeres en 1896</p>
          <p className="text-gray-300 text-xs sm:text-sm">Un comienzo sin ellas</p>
        </div>

        <div
          className={`bg-green-600/20 rounded-lg p-4 sm:p-6 text-center ${highlightYear === '2024' ? 'bg-opacity-50' : 'hover:bg-opacity-30'}`}
          onClick={() => onHighlightYearChange('2024')}
        >
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-green-400">~50%</h3>
          <p className="text-white font-semibold text-sm sm:text-base">Mujeres en 2024</p>
          <p className="text-gray-300 text-xs sm:text-sm">La paridad está cerca</p>
        </div>

        <div
          className={`bg-purple-600/20 rounded-lg p-4 sm:p-6 text-center ${highlightYear === '1900' ? 'bg-opacity-50' : 'hover:bg-opacity-30'}`}
          onClick={() => onHighlightYearChange('1900')}
        >
          <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-purple-400">1900</h3>
          <p className="text-white font-semibold text-sm sm:text-base">Primeras Pioneras</p>
          <p className="text-gray-300 text-xs sm:text-sm">22 mujeres en París</p>
        </div>
      </div>

      <div className="mt-4 sm:mt-6 bg-gradient-to-r from-pink-600/10 to-green-600/10 rounded-lg p-4 sm:p-6">
        <h3 className="text-lg sm:text-xl font-bold text-white mb-3 sm:mb-4">Hitos de la Inclusión</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-gray-300 text-xs sm:text-sm">
          <div>
            <strong className="text-pink-400">1900:</strong> Las primeras mujeres compiten en tenis y golf
          </div>
          <div>
            <strong className="text-pink-400">1928:</strong> Atletismo femenino entra al escenario olímpico
          </div>
          <div>
            <strong className="text-pink-400">1991:</strong> Nuevos deportes incluyen categorías femeninas
          </div>
          <div>
            <strong className="text-pink-400">2012:</strong> Todas las naciones envían atletas mujeres
          </div>
        </div>
      </div>
    </motion.div>
  );
}