import pandas as pd
import json
import os

# Ruta del dataset
dataset_path = 'public/dataset/all_olympic_medalists.csv'
output_dir = 'public/data'

# Crear directorio de salida si no existe
os.makedirs(output_dir, exist_ok=True)

# Leer el dataset
df = pd.read_csv(dataset_path)

# Limpieza de datos
df['country'] = df['country'].fillna('Unknown')
df['year'] = pd.to_numeric(df['year'], errors='coerce').fillna(0).astype(int)
df['event_gender'] = df['event_gender'].fillna('Unknown')
df['sport'] = df['sport'].fillna('Unknown')
df['medal'] = df['medal'].fillna('Unknown')

# Agregación por país
country_counts = df.groupby(['country', 'medal']).size().unstack(fill_value=0)
country_counts['total'] = country_counts.get('Gold', 0) + country_counts.get('Silver', 0) + country_counts.get('Bronze', 0)
country_counts = country_counts.reset_index().to_dict(orient='records')
country_counts = {row['country']: {
    'Gold': row.get('Gold', 0),
    'Silver': row.get('Silver', 0),
    'Bronze': row.get('Bronze', 0),
    'total': row['total']
} for row in country_counts}
with open(os.path.join(output_dir, 'countries.json'), 'w') as f:
    json.dump(country_counts, f, indent=2)

# Agregación por género y año
gender_by_year = df[df['year'] > 1800].groupby(['year', 'event_gender']).size().unstack(fill_value=0)
gender_by_year['total'] = gender_by_year.sum(axis=1)
gender_by_year = gender_by_year.reset_index().to_dict(orient='records')
gender_by_year = {row['year']: {
    'Male': row.get('Men', 0) + row.get("Men's", 0),
    'Female': row.get('Women', 0) + row.get("Women's", 0),
    'Mixed': row.get('Mixed', 0),
    'total': row['total']
} for row in gender_by_year}
with open(os.path.join(output_dir, 'gender_by_year.json'), 'w') as f:
    json.dump(gender_by_year, f, indent=2)

# Agregación por deporte
sport_counts = df.groupby('sport').size().to_dict()
with open(os.path.join(output_dir, 'sports.json'), 'w') as f:
    json.dump(sport_counts, f, indent=2)

# Agregación por año (timeline)
timeline_counts = df[df['year'] > 1800].groupby('year').size().to_dict()
with open(os.path.join(output_dir, 'timeline.json'), 'w') as f:
    json.dump(timeline_counts, f, indent=2)

# Métricas globales
metrics = {
    'total_medals': len(df),
    'countries_count': len(country_counts),
    'sports_count': len(sport_counts),
}
with open(os.path.join(output_dir, 'metrics.json'), 'w') as f:
    json.dump(metrics, f, indent=2)

print("Archivos JSON generados en public/data/")