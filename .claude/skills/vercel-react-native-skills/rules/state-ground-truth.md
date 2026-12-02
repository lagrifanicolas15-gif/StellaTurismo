---
title: El estado debe representar la verdad (ground truth)
impact: HIGH
impactDescription: lógica más limpia, depuración más fácil, una sola fuente de verdad
tags: state, derived-state, reanimated, hooks
---

## El estado debe representar la verdad (ground truth)

Las variables de estado (tanto `useState` de React como los shared values de Reanimated) deben
representar el estado real de algo (por ejemplo, `pressed`, `progress`, `isOpen`), no valores
visuales derivados (por ejemplo, `scale`, `opacity`, `translateY`). Derivar los valores visuales
del estado mediante cálculo o interpolación.

**Incorrecto (guardar la salida visual):**

```tsx
const scale = useSharedValue(1)

const tap = Gesture.Tap()
  .onBegin(() => {
    scale.set(withTiming(0.95))
  })
  .onFinalize(() => {
    scale.set(withTiming(1))
  })

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.get() }],
}))
```

**Correcto (guardar el estado, derivar lo visual):**

```tsx
const pressed = useSharedValue(0) // 0 = no presionado, 1 = presionado

const tap = Gesture.Tap()
  .onBegin(() => {
    pressed.set(withTiming(1))
  })
  .onFinalize(() => {
    pressed.set(withTiming(0))
  })

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: interpolate(pressed.get(), [0, 1], [1, 0.95]) }],
}))
```

**Por qué importa:**

Las variables de estado deben representar un "estado" real, no necesariamente un resultado final deseado.

1. **Fuente única de verdad**: el estado (`pressed`) describe lo que está pasando; lo visual se deriva
2. **Más fácil de extender**: agregar opacidad, rotación u otros efectos solo requiere más
   interpolaciones a partir del mismo estado
3. **Depuración**: ver `pressed = 1` es más claro que `scale = 0.95`
4. **Lógica reutilizable**: el mismo valor `pressed` puede controlar varias propiedades visuales

**El mismo principio para el estado de React:**

```tsx
// Incorrecto: guardar valores derivados
const [isExpanded, setIsExpanded] = useState(false)
const [height, setHeight] = useState(0)

useEffect(() => {
  setHeight(isExpanded ? 200 : 0)
}, [isExpanded])

// Correcto: derivar a partir del estado
const [isExpanded, setIsExpanded] = useState(false)
const height = isExpanded ? 200 : 0
```

El estado es la verdad mínima. Todo lo demás se deriva.
