---
title: Preferir useDerivedValue sobre useAnimatedReaction
impact: MEDIUM
impactDescription: código más limpio, seguimiento automático de dependencias
tags: animation, reanimated, derived-value
---

## Preferir useDerivedValue sobre useAnimatedReaction

Cuando se deriva un shared value a partir de otro, usar `useDerivedValue` en lugar de
`useAnimatedReaction`. Los valores derivados son declarativos, rastrean sus
dependencias automáticamente y devuelven un valor que se puede usar directamente.
Las reacciones animadas son para efectos secundarios, no para derivaciones.

**Incorrecto (useAnimatedReaction para derivar un valor):**

```tsx
import { useSharedValue, useAnimatedReaction } from 'react-native-reanimated'

function MyComponent() {
  const progress = useSharedValue(0)
  const opacity = useSharedValue(1)

  useAnimatedReaction(
    () => progress.value,
    (current) => {
      opacity.value = 1 - current
    }
  )

  // ...
}
```

**Correcto (useDerivedValue):**

```tsx
import { useSharedValue, useDerivedValue } from 'react-native-reanimated'

function MyComponent() {
  const progress = useSharedValue(0)

  const opacity = useDerivedValue(() => 1 - progress.get())

  // ...
}
```

Usar `useAnimatedReaction` solo para efectos secundarios que no producen un valor
(por ejemplo, disparar haptics, registrar logs o llamar a `runOnJS`).

Referencia:
[Reanimated useDerivedValue](https://docs.swmansion.com/react-native-reanimated/docs/core/useDerivedValue)
