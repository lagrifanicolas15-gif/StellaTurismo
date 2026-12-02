---
title: Usar contentInsetAdjustmentBehavior para las áreas seguras
impact: MEDIUM
impactDescription: manejo nativo de áreas seguras, sin saltos de layout
tags: safe-area, scrollview, layout
---

## Usar contentInsetAdjustmentBehavior para las áreas seguras

Usar `contentInsetAdjustmentBehavior="automatic"` en el ScrollView raíz en lugar de envolver el
contenido en SafeAreaView o agregar padding manual. Así iOS maneja los insets de área segura de forma
nativa, con un comportamiento de scroll correcto.

**Incorrecto (wrapper SafeAreaView):**

```tsx
import { SafeAreaView, ScrollView, View, Text } from 'react-native'

function MyScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <View>
          <Text>Contenido</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
```

**Incorrecto (padding manual para el área segura):**

```tsx
import { ScrollView, View, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

function MyScreen() {
  const insets = useSafeAreaInsets()

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top }}>
      <View>
        <Text>Contenido</Text>
      </View>
    </ScrollView>
  )
}
```

**Correcto (ajuste nativo del inset de contenido):**

```tsx
import { ScrollView, View, Text } from 'react-native'

function MyScreen() {
  return (
    <ScrollView contentInsetAdjustmentBehavior='automatic'>
      <View>
        <Text>Contenido</Text>
      </View>
    </ScrollView>
  )
}
```

El enfoque nativo maneja las áreas seguras dinámicas (teclado, barras de herramientas) y permite que el
contenido se desplace por detrás de la barra de estado de forma natural.
