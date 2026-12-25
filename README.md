# El Legado Olímpico

Narrativa visual interactiva sobre la historia de los Juegos Olímpicos modernos, desde Atenas 1896. El proyecto reúne **20 247 medallas**, **169 países** y **77 deportes** en gráficos explorables, una línea de tiempo y narración en audio por secciones.

## Qué incluye

- Portada con indicadores generales y narración introductoria.
- Línea de tiempo de medallas por año con filtro entre 1896 y 2024.
- Comparativa de países líderes en el medallero, con filtros por tipo de medalla.
- Evolución de la participación por género y año, con año destacado.
- Deportes con más medallas históricas.
- Música de fondo y seis pistas de narración en español con controles de reproducción y silencio.
- Interfaz responsive con animaciones al hacer scroll.

## Stack

- **Framework:** Next.js 14 con App Router
- **Lenguaje:** TypeScript y React 18
- **Estilos:** Tailwind CSS
- **Visualización:** Plotly con `react-plotly.js`
- **Animaciones:** Framer Motion
- **Iconos:** lucide-react
- **Procesamiento de datos:** Python y pandas

## Datos

El archivo base está en `public/dataset/all_olympic_medalists.csv` e incluye temporada, año, medalla, país, atletas, juegos, deporte, género del evento y nombre del evento.

El script `script/analyze_data.py` lee ese CSV y genera los archivos agregados que consume la aplicación en `public/data/`:

- `countries.json`: medallas por país y tipo.
- `gender_by_year.json`: participación por género y año.
- `sports.json`: medallas por deporte.
- `timeline.json`: medallas por año.
- `metrics.json`: totales generales.

Para regenerar los datos:

```bash
pip install pandas
python script/analyze_data.py
```

## Ejecutar en local

Requisitos: Node.js 18+ y npm.

```bash
npm install
npm run dev
```

Abre `http://localhost:3000`.

Para compilar y servir la versión de producción:

```bash
npm run build
npm run start
```

## Estructura

```text
app/                  Página principal, layout y estilos globales
components/           Gráficos y componentes de interfaz
lib/                  Utilidades
public/data/          JSON agregados que consume la app
public/dataset/       Dataset original en CSV
public/audio/         Música de fondo y narraciones
script/               Script de análisis y agregación de datos
types/                Declaraciones de tipos
```

La aplicación no necesita variables de entorno. Los datos y audios se sirven como archivos estáticos desde `public/`.
