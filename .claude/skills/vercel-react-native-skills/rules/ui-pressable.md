---
title: Usar Pressable en lugar de componentes Touchable
impact: LOW
impactDescription: API moderna, más flexible
tags: ui, pressable, touchable, gestures
---

## Usar Pressable en lugar de componentes Touchable

Nunca usar `TouchableOpacity` ni `TouchableHighlight`. Usar `Pressable` de
`react-native` o de `react-native-gesture-handler`.

**Incorrecto (componentes Touchable legacy):**

```tsx
import { TouchableOpacity } from 'react-native'

function MyButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Text>Presioná</Text>
    </TouchableOpacity>
  )
}
```

**Correcto (Pressable):**

```tsx
import { Pressable } from 'react-native'

function MyButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Text>Presioná</Text>
    </Pressable>
  )
}
```

**Correcto (Pressable de gesture handler para listas):**

```tsx
import { Pressable } from 'react-native-gesture-handler'

function ListItem({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Text>Ítem</Text>
    </Pressable>
  )
}
```

Dentro de listas desplazables, usar el Pressable de `react-native-gesture-handler` para una mejor
coordinación de gestos, siempre que también uses el ScrollView de `react-native-gesture-handler`.

**Para estados de pulsación animados (cambios de escala u opacidad):** usar `GestureDetector`
con shared values de Reanimated en lugar de la función de estilo de Pressable. Ver la regla
`animation-gesture-detector-press`.
