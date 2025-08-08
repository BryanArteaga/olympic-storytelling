'use client'

import { useEffect, useState, useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import dynamic from 'next/dynamic'
import { ChevronDown, Medal, Globe, Users, Volume2, VolumeX, Play, Pause, TrendingUp } from 'lucide-react'

// Importar componentes dinámicamente
const OlympicTimeline = dynamic(() => import('@/components/olympic-timeline'), { ssr: false })
const CountryDominance = dynamic(() => import('@/components/country-dominance'), { ssr: false })
const GenderEvolution = dynamic(() => import('@/components/gender-evolution'), { ssr: false })
const SportPopularity = dynamic(() => import('@/components/sport-popularity'), { ssr: false })

export default function OlympicStorytellingPage() {
  const [olympicData, setOlympicData] = useState<{
    countries: any
    gender: any
    sports: any
    timeline: any
    metrics: any
  }>({ countries: {}, gender: {}, sports: {}, timeline: {}, metrics: {} })
  const [loading, setLoading] = useState(true)
  const [isMuted, setIsMuted] = useState(true)
  const [showPlayPrompt, setShowPlayPrompt] = useState(false)
  const [activeNarration, setActiveNarration] = useState<string | null>(null)
  const [yearRange, setYearRange] = useState([1896, 2024])
  const [selectedCountries, setSelectedCountries] = useState<string[]>([])
  const [selectedMedals, setSelectedMedals] = useState<string[]>(['Gold', 'Silver', 'Bronze'])
  const [highlightYear, setHighlightYear] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const narrationRefs = {
    hero: useRef<HTMLAudioElement>(null),
    timeline: useRef<HTMLAudioElement>(null),
    country: useRef<HTMLAudioElement>(null),
    gender: useRef<HTMLAudioElement>(null),
    sports: useRef<HTMLAudioElement>(null),
    conclusion: useRef<HTMLAudioElement>(null),
  }
  const containerRef = useRef<HTMLDivElement>(null)
  const heroRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
    layoutEffect: false,
  })

  const backgroundY = useTransform(scrollYProgress, [0, 1], ['0%', '100%'])
  const iconFloat = useTransform(scrollYProgress, [0, 0.2], [0, -20])

  useEffect(() => {
    const loadData = async () => {
      try {
        const [countries, gender, sports, timeline, metrics] = await Promise.all([
          fetch('/data/countries.json').then((res) => res.json()),
          fetch('/data/gender_by_year.json').then((res) => res.json()),
          fetch('/data/sports.json').then((res) => res.json()),
          fetch('/data/timeline.json').then((res) => res.json()),
          fetch('/data/metrics.json').then((res) => res.json()),
        ])
        console.log('Datos cargados:', { countries, gender, sports, timeline, metrics })
        setOlympicData({
          countries,
          gender,
          sports,
          timeline,
          metrics,
        })
        setLoading(false)
      } catch (error) {
        console.error('Error al cargar datos:', error)
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const playAudio = async () => {
    if (audioRef.current) {
      try {
        await new Promise((resolve) => setTimeout(resolve, 100))
        await audioRef.current.play()
        setShowPlayPrompt(false)
        console.log('Audio de fondo iniciado correctamente')
      } catch (error) {
        console.error('Error al iniciar audio de fondo:', error)
        setShowPlayPrompt(true)
      }
    }
  }

  const toggleMute = () => {
    console.log('Toggle mute ejecutado, isMuted actual:', isMuted)
    if (audioRef.current) {
      if (isMuted) {
        audioRef.current.muted = false
        audioRef.current.volume = activeNarration ? 0.2 : 1.0
        playAudio()
      } else {
        audioRef.current.muted = true
      }
      setIsMuted(!isMuted)
    }
  }

  const toggleNarration = async (section: string) => {
    console.log('Toggle narración ejecutado, sección:', section, 'activeNarration:', activeNarration)
    const narrationAudio = narrationRefs[section as keyof typeof narrationRefs].current
    if (!narrationAudio) return

    if (activeNarration === section) {
      narrationAudio.pause()
      narrationAudio.currentTime = 0
      setActiveNarration(null)
      if (audioRef.current && !isMuted) {
        audioRef.current.volume = 1.0
      }
    } else {
      Object.values(narrationRefs).forEach((ref) => {
        if (ref.current) {
          ref.current.pause()
          ref.current.currentTime = 0
        }
      })
      setActiveNarration(section)
      try {
        narrationAudio.volume = 1.0
        await narrationAudio.play()
        if (audioRef.current && !isMuted) {
          audioRef.current.volume = 0.2
        }
      } catch (error) {
        console.error(`Error al reproducir narración para ${section}:`, error)
      }
    }
  }

  useEffect(() => {
    Object.entries(narrationRefs).forEach(([section, ref]) => {
      if (ref.current) {
        ref.current.addEventListener('ended', () => {
          setActiveNarration(null)
          if (audioRef.current && !isMuted) {
            audioRef.current.volume = 1.0
          }
          console.log(`Narración terminada para ${section}`)
        })
      }
    })
    return () => {
      Object.values(narrationRefs).forEach((ref) => {
        if (ref.current) {
          ref.current.removeEventListener('ended', () => {})
        }
      })
    }
  }, [isMuted])

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="animate-spin rounded-full h-24 w-24 md:h-32 md:w-32 border-b-2 border-white mx-auto mb-4"></div>
          <h2 className="text-xl md:text-2xl font-bold">Embárcate en la historia olímpica...</h2>
        </div>
      </div>
    )
  }

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleHighlightYearChange = (year: string) => {
    setHighlightYear(year);
  };

  return (
    <div ref={containerRef} className="relative bg-slate-900 text-white min-h-screen scroll-smooth">
      {/* Audio de fondo */}
      <audio ref={audioRef} src="/audio/olympic-theme.mp3" loop muted />
      {/* Audios de narración */}
      <audio ref={narrationRefs.hero} src="/audio/narration-hero.mp3" />
      <audio ref={narrationRefs.timeline} src="/audio/narration-timeline.mp3" />
      <audio ref={narrationRefs.country} src="/audio/narration-country.mp3" />
      <audio ref={narrationRefs.gender} src="/audio/narration-gender.mp3" />
      <audio ref={narrationRefs.sports} src="/audio/narration-sports.mp3" />
      <audio ref={narrationRefs.conclusion} src="/audio/narration-conclusion.mp3" />

      {/* Botón de mute/unmute */}
      <button
        onClick={toggleMute}
        className="fixed top-4 left-4 z-50 bg-slate-800/80 backdrop-blur-sm rounded-full p-2 md:p-3 hover:bg-slate-700 transition-colors"
        aria-label={isMuted ? 'Activar sonido' : 'Silenciar'}
      >
        {isMuted ? <VolumeX className="w-5 h-5 md:w-6 md:h-6 text-white" /> : <Volume2 className="w-5 h-5 md:w-6 md:h-6 text-white" />}
      </button>

      {/* Mensaje de interacción si el autoplay falla */}
      {showPlayPrompt && (
        <div className="fixed top-16 left-4 z-50 bg-yellow-600/80 backdrop-blur-sm rounded-lg p-4 text-white text-sm max-w-xs">
          Por favor, haz clic en el botón de sonido para activar la música de fondo.
          <button
            onClick={() => setShowPlayPrompt(false)}
            className="ml-2 underline"
            aria-label="Cerrar mensaje"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative h-screen overflow-hidden bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <motion.div
          style={{ y: backgroundY }}
          className="absolute inset-0 bg-[url('/placeholder.svg?height=1080&width=1920')] bg-cover bg-center opacity-20"
        />

        <div ref={heroRef} className="relative z-10 h-full flex flex-col items-center justify-center text-center text-white px-4 sm:px-6 md:px-8">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold mb-4 sm:mb-6 bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 bg-clip-text text-transparent">
              EL LEGADO OLÍMPICO
            </h1>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl mb-6 sm:mb-8 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto leading-relaxed text-balance text-shadow">
              Hace 128 años, en Atenas 1896, nacía un sueño: los Juegos Olímpicos modernos. Desde entonces, han unido al mundo en una celebración de esfuerzo, diversidad y gloria. Explora cómo los datos cuentan esta épica historia de humanidad y triunfo.
            </p>
            <button
              onClick={() => toggleNarration('hero')}
              className="relative mb-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'hero' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'hero' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'hero' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
            <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-6 md:space-x-8 text-xs sm:text-sm md:text-base">
              <motion.div style={{ y: iconFloat }} className="flex items-center space-x-2 animate-bounce-slow">
                <Medal className="w-5 h-5 md:w-6 md:h-6 text-yellow-400" />
                <span>{olympicData.metrics.total_medals.toLocaleString()} Medallistas</span>
              </motion.div>
              <motion.div style={{ y: iconFloat }} className="flex items-center space-x-2 animate-bounce-slow delay-100">
                <Globe className="w-5 h-5 md:w-6 md:h-6 text-blue-400" />
                <span>{olympicData.metrics.countries_count}+ Naciones</span>
              </motion.div>
              <motion.div style={{ y: iconFloat }} className="flex items-center space-x-2 animate-bounce-slow delay-200">
                <Users className="w-5 h-5 md:w-6 md:h-6 text-green-400" />
                <span>{olympicData.metrics.sports_count}+ Deportes</span>
              </motion.div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="absolute bottom-4 sm:bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <ChevronDown className="w-6 h-6 md:w-8 md:h-8 text-white" />
        </motion.div>
      </section>

      {/* Chapter 1: Timeline Evolution */}
      <section id="timeline" className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 sm:mb-12 md:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 text-shadow">
              UN SIGLO DE CRECIMIENTO
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto leading-relaxed text-balance">
              Desde los 241 atletas de Atenas 1896 hasta los más de 11,000 en París 2024, los Juegos Olímpicos han crecido en escala y ambición. Este gráfico muestra cómo las medallas reflejan momentos clave: guerras, boicots y el ascenso global del deporte.
            </p>
            <div className="mt-4">
              <label className="block text-sm text-gray-300 mb-2">Rango de Años: {yearRange[0]} - {yearRange[1]}</label>
              <input
                type="range"
                min="1896"
                max="2024"
                value={yearRange[1]}
                onChange={(e) => setYearRange([yearRange[0], parseInt(e.target.value)])}
                className="w-full"
              />
            </div>
            <button
              onClick={() => toggleNarration('timeline')}
              className="relative mt-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'timeline' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'timeline' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'timeline' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
          </motion.div>

          <OlympicTimeline data={olympicData.timeline} yearRange={yearRange} />
        </div>
      </section>

      {/* Chapter 2: Country Dominance */}
      <section id="country" className="min-h-screen bg-gradient-to-b from-slate-800 to-slate-700 section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 sm:mb-12 md:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 text-shadow">
              TITANES DEL PODIO
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto leading-relaxed text-balance">
              Algunas naciones han dejado una huella imborrable en la historia olímpica. Desde los Estados Unidos hasta potencias emergentes, este gráfico revela quiénes han dominado el medallero y cómo su legado inspira al mundo.
            </p>
            <div className="mt-4">
              <div className="flex space-x-4">
              </div>
            </div>
            <button
              onClick={() => toggleNarration('country')}
              className="relative mt-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'country' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'country' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'country' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
          </motion.div>

          <CountryDominance data={olympicData.countries} selectedMedals={selectedMedals} />
        </div>
      </section>

      {/* Chapter 3: Gender Evolution */}
      <section id="gender" className="min-h-screen bg-gradient-to-b from-slate-700 to-slate-600 section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 sm:mb-12 md:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 text-shadow">
              EL TRIUNFO DE LA IGUALDAD
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto leading-relaxed text-balance">
              En 1896, las mujeres no tenían lugar en los Juegos. Hoy, la paridad está al alcance. Explora cómo la inclusión femenina ha transformado los Olímpicos, desde las pioneras de 1900 hasta la casi igualdad en 2024.
            </p>
            <button
              onClick={() => toggleNarration('gender')}
              className="relative mt-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'gender' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'gender' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'gender' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
          </motion.div>

          <GenderEvolution data={olympicData.gender} highlightYear={highlightYear} onHighlightYearChange={handleHighlightYearChange} />
          <div className="mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
          </div>
        </div>
      </section>

      {/* Chapter 4: Sport Popularity */}
      <section id="sports" className="min-h-screen bg-gradient-to-b from-slate-600 to-slate-900 section-padding">
        <div className="container-custom">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center mb-8 sm:mb-12 md:mb-16"
          >
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 sm:mb-6 text-shadow">
              LA PASIÓN DE LOS DEPORTES
            </h2>
            <p className="text-sm sm:text-base md:text-lg lg:text-xl text-gray-300 max-w-xl sm:max-w-2xl md:max-w-3xl mx-auto leading-relaxed text-balance">
              Del atletismo clásico al skateboarding moderno, los deportes olímpicos capturan el espíritu de cada era. Descubre cuáles disciplinas han brillado más y cómo han evolucionado con el tiempo.
            </p>
            <button
              onClick={() => toggleNarration('sports')}
              className="relative mt-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'sports' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'sports' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'sports' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
          </motion.div>

          <SportPopularity data={olympicData.sports} />
        </div>
      </section>

      {/* Conclusion */}
      <section id="conclusion" className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 section-padding flex items-center">
        <div className="container-custom text-center">
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h2 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 sm:mb-8 text-shadow">
              UN FUTURO SIN LÍMITES
            </h2>
            <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-gray-300 max-w-xl sm:max-w-2xl md:max-w-4xl mx-auto mb-8 sm:mb-12 leading-relaxed text-balance">
              Los Juegos Olímpicos son más que competencia: son un testimonio de la resiliencia humana, la unidad global y la búsqueda de la grandeza. Desde 1896 hasta hoy, esta historia sigue creciendo, inspirando a cada generación a soñar más alto.
            </p>
            <button
              onClick={() => toggleNarration('conclusion')}
              className="relative mb-4 group bg-gradient-to-r from-yellow-400 via-red-500 to-blue-600 text-white rounded-full p-2 md:p-3 hover:scale-110 transition-transform duration-300 shadow-md hover:shadow-lg"
              aria-label={activeNarration === 'conclusion' ? 'Pausar narración' : 'Reproducir narración'}
            >
              {activeNarration === 'conclusion' ? (
                <Pause className="w-5 h-5 md:w-6 md:h-6" />
              ) : (
                <Play className="w-5 h-5 md:w-6 md:h-6" />
              )}
              <span className="absolute hidden group-hover:block -top-10 left-1/2 transform -translate-x-1/2 bg-slate-800/90 text-white text-xs rounded py-1 px-2">
                {activeNarration === 'conclusion' ? 'Pausar' : 'Reproducir'}
              </span>
            </button>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-xl sm:max-w-2xl md:max-w-4xl mx-auto">
              <div
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-6 hover-lift card-hover cursor-pointer"
                onClick={() => scrollToSection('timeline')}
              >
                <TrendingUp className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-green-400 mx-auto mb-3 sm:mb-4 animate-pulse-slow" />
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Crecimiento Global</h3>
                <p className="text-gray-300 text-sm sm:text-base">De 14 países a más de 200 en competencia</p>
              </div>
              <div
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-6 hover-lift card-hover cursor-pointer"
                onClick={() => scrollToSection('gender')}
              >
                <Users className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-blue-400 mx-auto mb-3 sm:mb-4 animate-pulse-slow delay-100" />
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Inclusión Universal</h3>
                <p className="text-gray-300 text-sm sm:text-base">Hombres y mujeres, juntos en igualdad</p>
              </div>
              <div
                className="bg-white/10 backdrop-blur-sm rounded-lg p-4 sm:p-6 hover-lift card-hover cursor-pointer"
                onClick={() => scrollToSection('sports')}
              >
                <Medal className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-yellow-400 mx-auto mb-3 sm:mb-4 animate-pulse-slow delay-200" />
                <h3 className="text-lg sm:text-xl font-bold text-white mb-2">Gloria Eterna</h3>
                <p className="text-gray-300 text-sm sm:text-base">Récords rotos, sueños alcanzados</p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}