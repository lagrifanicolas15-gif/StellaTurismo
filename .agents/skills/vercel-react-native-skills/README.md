# Guías de React Native

Repositorio estructurado para crear y mantener las mejores prácticas de React
Native, optimizado para agentes y LLMs.

## Estructura

- `rules/` - Archivos de reglas individuales (una regla por archivo)
  - `_sections.md` - Metadatos de las secciones (títulos, impactos, descripciones)
  - `_template.md` - Plantilla para crear reglas nuevas
  - `area-description.md` - Archivos de reglas individuales
- `metadata.json` - Metadatos del documento (versión, organización, resumen)
- **`AGENTS.md`** - Salida compilada (generada)

## Reglas

### Renderizado base (CRÍTICO)

- `rendering-text-in-text-component.md` - Envolver las cadenas en componentes Text
- `rendering-no-falsy-and.md` - Evitar el operador && con valores falsy en JSX

### Rendimiento de listas (ALTO)

- `list-performance-virtualize.md` - Usar listas virtualizadas (LegendList,
  FlashList)
- `list-performance-function-references.md` - Mantener referencias de objetos estables
- `list-performance-callbacks.md` - Subir los callbacks a la raíz de la lista
- `list-performance-inline-objects.md` - Evitar objetos en línea en renderItem
- `list-performance-item-memo.md` - Pasar primitivos para la memoización
- `list-performance-item-expensive.md` - Mantener los ítems de lista livianos
- `list-performance-images.md` - Usar imágenes comprimidas en listas
- `list-performance-item-types.md` - Usar tipos de ítem para listas heterogéneas

### Animación (ALTO)

- `animation-gpu-properties.md` - Animar transform/opacity en lugar del layout
- `animation-gesture-detector-press.md` - Usar GestureDetector para animaciones
  de pulsación
- `animation-derived-value.md` - Preferir useDerivedValue sobre useAnimatedReaction

### Rendimiento de scroll (ALTO)

- `scroll-position-no-state.md` - Nunca guardar la posición del scroll en useState

### Navegación (ALTO)

- `navigation-native-navigators.md` - Usar stack y tabs nativos

### Estado de React (MEDIO)

- `react-state-dispatcher.md` - Usar actualizaciones funcionales de setState
- `react-state-fallback.md` - El estado debe representar solo la intención del usuario
- `react-state-minimize.md` - Minimizar las variables de estado y derivar valores

### Arquitectura de estado (MEDIO)

- `state-ground-truth.md` - El estado debe representar la verdad (ground truth)

### React Compiler (MEDIO)

- `react-compiler-destructure-functions.md` - Desestructurar funciones temprano
- `react-compiler-reanimated-shared-values.md` - Usar .get()/.set() con shared
  values

### Interfaz de usuario (MEDIO)

- `ui-expo-image.md` - Usar expo-image para imágenes optimizadas
- `ui-image-gallery.md` - Usar Galeria para lightbox/galerías
- `ui-menus.md` - Menús desplegables y contextuales nativos con Zeego
- `ui-native-modals.md` - Usar Modal nativo con formSheet
- `ui-pressable.md` - Usar Pressable en lugar de TouchableOpacity
- `ui-measure-views.md` - Medir las dimensiones de las vistas
- `ui-safe-area-scroll.md` - Usar contentInsetAdjustmentBehavior
- `ui-scrollview-content-inset.md` - Usar contentInset para espaciado dinámico
- `ui-styling.md` - Patrones de estilo modernos (gap, boxShadow, gradientes)

### Design system (MEDIO)

- `design-system-compound-components.md` - Usar componentes compuestos

### Monorepo (BAJO)

- `monorepo-native-deps-in-app.md` - Instalar las dependencias nativas en el directorio de la app
- `monorepo-single-dependency-versions.md` - Una sola versión de cada dependencia

### Dependencias de terceros (BAJO)

- `imports-design-system-folder.md` - Importar desde la carpeta del design system

### JavaScript (BAJO)

- `js-hoist-intl.md` - Subir (hoist) la creación del formateador Intl

### Fuentes (BAJO)

- `fonts-config-plugin.md` - Cargar las fuentes de forma nativa al compilar

## Crear una regla nueva

1. Copiar `rules/_template.md` a `rules/area-descripcion.md`
2. Elegir el prefijo de área correspondiente:
   - `rendering-` para Renderizado base
   - `list-performance-` para Rendimiento de listas
   - `animation-` para Animación
   - `scroll-` para Rendimiento de scroll
   - `navigation-` para Navegación
   - `react-state-` para Estado de React
   - `state-` para Arquitectura de estado
   - `react-compiler-` para React Compiler
   - `ui-` para Interfaz de usuario
   - `design-system-` para Design system
   - `monorepo-` para Monorepo
   - `imports-` para Dependencias de terceros
   - `js-` para JavaScript
   - `fonts-` para Fuentes
3. Completar el frontmatter y el contenido
4. Asegurarse de tener ejemplos claros con sus explicaciones

## Estructura de los archivos de reglas

Cada archivo de regla debe seguir esta estructura:

````markdown
---
title: Título de la regla
impact: MEDIUM
impactDescription: Descripción opcional
tags: tag1, tag2, tag3
---

## Título de la regla

Breve explicación de la regla y por qué importa.

**Incorrecto (descripción de qué está mal):**

```tsx
// Ejemplo de código malo
```
````

**Correcto (descripción de qué está bien):**

```tsx
// Ejemplo de código bueno
```

Referencia: [Link](https://example.com)

```

## Convención de nombres de archivos

- Los archivos que empiezan con `_` son especiales (se excluyen del build)
- Archivos de reglas: `area-descripcion.md` (por ejemplo, `animation-gpu-properties.md`)
- La sección se infiere automáticamente del prefijo del nombre del archivo
- Las reglas se ordenan alfabéticamente por título dentro de cada sección

## Niveles de impacto

- `CRITICAL` (CRÍTICO) - Máxima prioridad, causa crashes o UI rota
- `HIGH` (ALTO) - Mejoras de rendimiento significativas
- `MEDIUM` (MEDIO) - Mejoras de rendimiento moderadas
- `LOW` (BAJO) - Mejoras incrementales
```

Nota: los valores de `impact` en el frontmatter (CRITICAL, HIGH, MEDIUM, LOW) se mantienen en inglés porque son parte del formato que procesa el build.
