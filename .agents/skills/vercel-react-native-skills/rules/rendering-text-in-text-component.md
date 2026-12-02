---
title: Envolver strings en componentes Text
impact: CRITICAL
impactDescription: evita crashes en tiempo de ejecución
tags: rendering, text, core
---

## Envolver strings en componentes Text

Los strings deben renderizarse dentro de `<Text>`. React Native crashea si un string es
hijo directo de `<View>`.

**Incorrecto (crashea):**

```tsx
import { View } from 'react-native'

function Greeting({ name }: { name: string }) {
  return <View>Hola, {name}!</View>
}
// Error: Text strings must be rendered within a <Text> component.
```

**Correcto:**

```tsx
import { View, Text } from 'react-native'

function Greeting({ name }: { name: string }) {
  return (
    <View>
      <Text>Hola, {name}!</Text>
    </View>
  )
}
```
