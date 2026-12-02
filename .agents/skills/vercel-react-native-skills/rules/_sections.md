# Secciones

Este archivo define todas las secciones, su orden, los niveles de impacto y las descripciones.
El ID de la sección (entre paréntesis) es el prefijo del nombre de archivo que agrupa las reglas.

---

## 1. Renderizado base (rendering)

**Impacto:** CRÍTICO  
**Descripción:** Reglas fundamentales de renderizado en React Native. Las violaciones causan
crashes en tiempo de ejecución o UI rota.

## 2. Rendimiento de listas (list-performance)

**Impacto:** ALTO  
**Descripción:** Optimización de listas virtualizadas (FlatList, LegendList, FlashList)
para un scroll fluido y actualizaciones rápidas.

## 3. Animación (animation)

**Impacto:** ALTO  
**Descripción:** Animaciones aceleradas por GPU, patrones de Reanimated y evitar el
thrashing de renderizado durante los gestos.

## 4. Rendimiento de scroll (scroll)

**Impacto:** ALTO  
**Descripción:** Seguimiento de la posición del scroll sin causar thrashing de renderizado.

## 5. Navegación (navigation)

**Impacto:** ALTO  
**Descripción:** Uso de navegadores nativos para stack y tabs en lugar de alternativas
basadas en JS.

## 6. Estado de React (react-state)

**Impacto:** MEDIO  
**Descripción:** Patrones para manejar el estado de React evitando closures obsoletos y
re-renders innecesarios.

## 7. Arquitectura de estado (state)

**Impacto:** MEDIO  
**Descripción:** Principios de ground truth para las variables de estado y los valores derivados.

## 8. React Compiler (react-compiler)

**Impacto:** MEDIO  
**Descripción:** Patrones de compatibilidad de React Compiler con React Native y Reanimated.

## 9. Interfaz de usuario (ui)

**Impacto:** MEDIO  
**Descripción:** Patrones nativos de UI para imágenes, menús, modales, estilos y
interfaces coherentes con cada plataforma.

## 10. Design system (design-system)

**Impacto:** MEDIO  
**Descripción:** Patrones de arquitectura para construir librerías de componentes mantenibles.

## 11. Monorepo (monorepo)

**Impacto:** BAJO  
**Descripción:** Gestión de dependencias y configuración de módulos nativos en monorepos.

## 12. Dependencias de terceros (imports)

**Impacto:** BAJO  
**Descripción:** Envolver y reexportar dependencias de terceros para facilitar el mantenimiento.

## 13. JavaScript (js)

**Impacto:** BAJO  
**Descripción:** Microoptimizaciones como subir (hoist) la creación de objetos costosos.

## 14. Fuentes (fonts)

**Impacto:** BAJO  
**Descripción:** Carga nativa de fuentes para mejorar el rendimiento.
