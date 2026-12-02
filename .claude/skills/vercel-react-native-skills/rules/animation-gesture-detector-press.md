---
title: Usar GestureDetector para estados de pulsación animados
impact: MEDIUM
impactDescription: animaciones en el hilo de UI, feedback de pulsación más fluido
tags: animation, gestures, press, reanimated
---

## Usar GestureDetector para estados de pulsación animados

Para estados de pulsación animados (escala, opacidad al presionar), usar `GestureDetector` con
`Gesture.Tap()` y shared values en lugar de `onPressIn`/`onPressOut` de Pressable. Los
callbacks de gestos se ejecutan en el hilo de UI como worklets, sin ida y vuelta por el
hilo de JS para las animaciones de pulsación.

**Incorrecto (Pressable con callbacks en el hilo de JS):**

```tsx
import { Pressable } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated'

function AnimatedButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withTiming(0.95))}
      onPressOut={() => (scale.value = withTiming(1))}
    >
      <Animated.View style={animatedStyle}>
        <Text>Presioná</Text>
      </Animated.View>
    </Pressable>
  )
}
```

**Correcto (GestureDetector con worklets en el hilo de UI):**

```tsx
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated'

function AnimatedButton({ onPress }: { onPress: () => void }) {
  // Guardar el ESTADO de la pulsación (0 = no presionado, 1 = presionado)
  const pressed = useSharedValue(0)

  const tap = Gesture.Tap()
    .onBegin(() => {
      pressed.set(withTiming(1))
    })
    .onFinalize(() => {
      pressed.set(withTiming(0))
    })
    .onEnd(() => {
      runOnJS(onPress)()
    })

  // Derivar los valores visuales a partir del estado
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(withTiming(pressed.get()), [0, 1], [1, 0.95]) },
    ],
  }))

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={animatedStyle}>
        <Text>Presioná</Text>
      </Animated.View>
    </GestureDetector>
  )
}
```

Guardar el **estado** de la pulsación (0 o 1) y derivar la escala con `interpolate`.
Así el shared value sigue siendo la fuente de verdad. Usar `runOnJS` para llamar
funciones de JS desde worklets. Usar `.set()` y `.get()` para compatibilidad con React Compiler.

Referencia:
[Gesture Handler Tap Gesture](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/tap-gesture)
