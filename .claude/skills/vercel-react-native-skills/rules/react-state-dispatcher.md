---
title: Usar updaters de dispatch en useState para estado que depende del valor actual
impact: MEDIUM
impactDescription: evita closures obsoletos y re-renders innecesarios
tags: state, hooks, useState, callbacks
---

## Usar updaters de dispatch para estado que depende del valor actual

Cuando el siguiente estado depende del estado actual, usar un updater de dispatch
(`setState(prev => ...)`) en lugar de leer la variable de estado directamente en un
callback. Así se evitan los closures obsoletos y se compara siempre contra el valor más reciente.

**Incorrecto (lee el estado directamente):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  // size puede estar obsoleto dentro de este closure
  if (size?.width !== width || size?.height !== height) {
    setSize({ width, height })
  }
}
```

**Correcto (updater de dispatch):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize((prev) => {
    if (prev?.width === width && prev?.height === height) return prev
    return { width, height }
  })
}
```

Devolver el valor previo desde el updater omite el re-render.

Para estados primitivos no hace falta comparar valores antes de disparar un re-render.

**Incorrecto (comparación innecesaria para un estado primitivo):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize((prev) => (prev === width ? prev : width))
}
```

**Correcto (asigna el estado primitivo directamente):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize(width)
}
```

Sin embargo, si el siguiente estado depende del estado actual, igual hay que usar un
updater de dispatch.

**Incorrecto (lee el estado directamente desde el callback):**

```tsx
const [count, setCount] = useState(0)

const onTap = () => {
  setCount(count + 1)
}
```

**Correcto (updater de dispatch):**

```tsx
const [count, setCount] = useState(0)

const onTap = () => {
  setCount((prev) => prev + 1)
}
```
