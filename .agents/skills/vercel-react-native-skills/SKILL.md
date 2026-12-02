---
name: vercel-react-native-skills
description:
  Mejores prácticas de React Native y Expo para crear apps móviles de alto
  rendimiento. Usar al construir componentes de React Native, optimizar el
  rendimiento de listas, implementar animaciones o trabajar con módulos nativos.
  Se activa en tareas que involucren React Native, Expo, rendimiento móvil o
  APIs nativas de la plataforma.
license: MIT
metadata:
  author: vercel
  version: '1.0.0'
---

# Skills de React Native

Mejores prácticas completas para aplicaciones de React Native y Expo. Contiene
reglas de varias categorías que cubren rendimiento, animaciones, patrones de UI
y optimizaciones específicas de cada plataforma.

## Cuándo aplicarlas

Consultar estas guías cuando:

- Se estén construyendo apps de React Native o Expo
- Se quiera optimizar el rendimiento de listas y scroll
- Se implementen animaciones con Reanimated
- Se trabaje con imágenes y medios
- Se configuren módulos nativos o fuentes
- Se estructuren proyectos monorepo con dependencias nativas

## Categorías de reglas por prioridad

| Prioridad | Categoría              | Impacto  | Prefijo              |
| --------- | ---------------------- | -------- | -------------------- |
| 1         | Rendimiento de listas  | CRÍTICO  | `list-performance-`  |
| 2         | Animación              | ALTO     | `animation-`         |
| 3         | Navegación             | ALTO     | `navigation-`        |
| 4         | Patrones de UI         | ALTO     | `ui-`                |
| 5         | Manejo de estado       | MEDIO    | `react-state-`       |
| 6         | Renderizado            | MEDIO    | `rendering-`         |
| 7         | Monorepo               | MEDIO    | `monorepo-`          |
| 8         | Configuración          | BAJO     | `fonts-`, `imports-` |

## Referencia rápida

### 1. Rendimiento de listas (CRÍTICO)

- `list-performance-virtualize` - Usar FlashList para listas grandes
- `list-performance-item-memo` - Memoizar los componentes de ítem de lista
- `list-performance-callbacks` - Estabilizar las referencias de callbacks
- `list-performance-inline-objects` - Evitar objetos de estilo en línea
- `list-performance-function-references` - Sacar funciones fuera del render
- `list-performance-images` - Optimizar imágenes en listas
- `list-performance-item-expensive` - Mover trabajo costoso fuera de los ítems
- `list-performance-item-types` - Usar tipos de ítem para listas heterogéneas

### 2. Animación (ALTO)

- `animation-gpu-properties` - Animar solo transform y opacity
- `animation-derived-value` - Usar useDerivedValue para animaciones calculadas
- `animation-gesture-detector-press` - Usar Gesture.Tap en lugar de Pressable

### 3. Navegación (ALTO)

- `navigation-native-navigators` - Usar stack y tabs nativos en lugar de navegadores JS

### 4. Patrones de UI (ALTO)

- `ui-expo-image` - Usar expo-image para todas las imágenes
- `ui-image-gallery` - Usar Galeria para lightboxes de imágenes
- `ui-pressable` - Usar Pressable en lugar de TouchableOpacity
- `ui-safe-area-scroll` - Manejar las áreas seguras en los ScrollView
- `ui-scrollview-content-inset` - Usar contentInset para los encabezados
- `ui-menus` - Usar menús contextuales nativos
- `ui-native-modals` - Usar modales nativos cuando sea posible
- `ui-measure-views` - Usar onLayout, no measure()
- `ui-styling` - Usar StyleSheet.create o Nativewind

### 5. Manejo de estado (MEDIO)

- `react-state-minimize` - Minimizar las suscripciones de estado
- `react-state-dispatcher` - Usar el patrón dispatcher para callbacks
- `react-state-fallback` - Mostrar un fallback en el primer render
- `react-compiler-destructure-functions` - Desestructurar para React Compiler
- `react-compiler-reanimated-shared-values` - Manejar shared values con el compiler

### 6. Renderizado (MEDIO)

- `rendering-text-in-text-component` - Envolver el texto en componentes Text
- `rendering-no-falsy-and` - Evitar `&&` con valores falsy en el renderizado condicional

### 7. Monorepo (MEDIO)

- `monorepo-native-deps-in-app` - Mantener las dependencias nativas en el paquete de la app
- `monorepo-single-dependency-versions` - Usar una sola versión por dependencia en todos los paquetes

### 8. Configuración (BAJO)

- `fonts-config-plugin` - Usar config plugins para fuentes personalizadas
- `imports-design-system-folder` - Organizar los imports del design system
- `js-hoist-intl` - Subir (hoist) la creación del objeto Intl

## Cómo usarlas

Leer los archivos de reglas individuales para ver explicaciones detalladas y ejemplos de código:

```
rules/list-performance-virtualize.md
rules/animation-gpu-properties.md
```

Cada archivo de regla contiene:

- Una breve explicación de por qué importa
- Un ejemplo de código incorrecto con su explicación
- Un ejemplo de código correcto con su explicación
- Contexto adicional y referencias

## Documento compilado completo

Para la guía completa con todas las reglas desarrolladas: `AGENTS.md`
