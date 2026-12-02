---
title: Medir las dimensiones de las vistas
impact: MEDIUM
impactDescription: medición sincrónica, evita re-renders innecesarios
tags: layout, measurement, onLayout, useLayoutEffect
---

## Medir las dimensiones de las vistas

Usar tanto `useLayoutEffect` (sincrónico) como `onLayout` (para las actualizaciones). La medición
sincrónica da el tamaño inicial de inmediato; `onLayout` lo mantiene actualizado cuando la vista
cambia. Para estados no primitivos, usar un updater de dispatch para comparar valores y evitar
re-renders innecesarios.

**Solo altura:**

```tsx
import { useLayoutEffect, useRef, useState } from 'react'
import { View, LayoutChangeEvent } from 'react-native'

function MeasuredBox({ children }: { children: React.ReactNode }) {
  const ref = useRef<View>(null)
  const [height, setHeight] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    // Medición sincrónica al montar (RN 0.82+)
    const rect = ref.current?.getBoundingClientRect()
    if (rect) setHeight(rect.height)
    // Antes de 0.82: ref.current?.measure((x, y, w, h) => setHeight(h))
  }, [])

  const onLayout = (e: LayoutChangeEvent) => {
    setHeight(e.nativeEvent.layout.height)
  }

  return (
    <View ref={ref} onLayout={onLayout}>
      {children}
    </View>
  )
}
```

**Ambas dimensiones:**

```tsx
import { useLayoutEffect, useRef, useState } from 'react'
import { View, LayoutChangeEvent } from 'react-native'

type Size = { width: number; height: number }

function MeasuredBox({ children }: { children: React.ReactNode }) {
  const ref = useRef<View>(null)
  const [size, setSize] = useState<Size | undefined>(undefined)

  useLayoutEffect(() => {
    const rect = ref.current?.getBoundingClientRect()
    if (rect) setSize({ width: rect.width, height: rect.height })
  }, [])

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setSize((prev) => {
      // para estados no primitivos, comparar valores antes de disparar un re-render
      if (prev?.width === width && prev?.height === height) return prev
      return { width, height }
    })
  }

  return (
    <View ref={ref} onLayout={onLayout}>
      {children}
    </View>
  )
}
```

Usar setState funcional para comparar: no leer el estado directamente en el callback.
