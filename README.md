# Giga Maps

> Clon de la aplicación **Giga Maps** (UNICEF Project Connect) - Visualización de conectividad escolar mundial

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

### Características Implementadas

✅ **Mapa base** - CartoDB Dark Matter (estilo cyberpunk)  
✅ **Carga de datos** - Hook personalizado con estados loading/error  
✅ **Visualización** - 508 escuelas con puntos cian dinámicos  
✅ **Responsivo** - Adaptable a cambios de ventana  
✅ **TypeScript** - Tipado completo para máxima seguridad  

## 🎯 Lanzar Proyecto

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Abrir http://localhost:5173
```

## 🌍 Datos

- **Dataset:** School_ExtremeHeat_IDX.geojson
- **Ubicación:** `public/data/`
- **Contenido:** 508 escuelas de Mozambique con índice de calor (0-100)

## 🎨 Estilo Visual

- **Color principal:** Cian cyberpunk (`#00ffff`)
- **Radio dinámico:** Escalas con zoom (2px-20px)
- **Opacidad:** 0.6 para efecto de brillo superpuesto
- **Bordes:** Blancos 0.5px para definición

---

Desarrollado como clon educativo de **UNICEF Giga Maps**

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
