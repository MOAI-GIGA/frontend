# GIGA ITU | MOAI

> Aplicación **Giga ITU** (UNICEF Project Connect) - Visualización de conectividad escolar mundial

## 🚀 Stack Tecnológico

- **Framework:** React 18 + TypeScript + Vite
- **Mapa:** MapLibre GL (fork open source de Mapbox)
- **Estilos:** Tailwind CSS
- **Datos:** GeoJSON local (escuelas de Mozambique con índice de calor extremo)

## 🏗️ Arquitectura

```
src/
├── components/
│   └── Map/
│       └── MapContainer.tsx    # Componente principal del mapa
├── hooks/
│   └── useGeoJSON.ts           # Hook para carga de datos GeoJSON
├── types/
│   └── geojson.ts              # Tipos TypeScript para datos
├── services/                   # Servicios y APIs (futuro)
└── utils/                      # Utilidades (futuro)
```



## 🎯 Lanzar Proyecto

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Abrir http://localhost:5173
```

## Acceso demo

https://moai-giga.netlify.app/

username
```bash
admin
```
password
```bash
giga2026
```
