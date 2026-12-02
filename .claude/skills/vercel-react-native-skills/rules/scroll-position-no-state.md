---
title: Nunca guardar la posición del scroll en useState
impact: HIGH
impactDescription: evita el thrashing de renders durante el scroll
tags: scroll, performance, reanimated, useRef
---

## Nunca guardar la posición del scroll en useState

Nunca guardar la posición del scroll en `useState`. Los eventos de scroll se disparan muy
seguido: las actualizaciones de estado provocan thrashing de renders y frames perdidos. Usar un
shared value de Reanimated para animaciones o un ref para un seguimiento no reactivo.

**Incorrecto (useState provoca saltos):**

```tsx
import { useState } from 'react'
import {
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'

function Feed() {
  const [scrollY, setScrollY] = useState(0)

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(e.nativeEvent.contentOffset.y) // re-renderiza en cada frame
  }

  return <ScrollView onScroll={onScroll} scrollEventThrottle={16} />
}
```

**Correcto (Reanimated para animaciones):**

```tsx
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated'

function Feed() {
  const scrollY = useSharedValue(0)

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y // corre en el hilo de UI, sin re-render
    },
  })

  return (
    <Animated.ScrollView
      onScroll={onScroll}
      // un número más alto rinde mejor, pero se dispara con menos frecuencia.
      // quitarlo si necesitás más precisión que rendimiento.
      scrollEventThrottle={16}
    />
  )
}
```

**Correcto (ref para un seguimiento no reactivo):**

```tsx
import { useRef } from 'react'
import {
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'

function Feed() {
  const scrollY = useRef(0)

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y // sin re-render
  }

  return <ScrollView onScroll={onScroll} scrollEventThrottle={16} />
}
```
