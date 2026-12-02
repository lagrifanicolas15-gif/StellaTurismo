---
title: Cargar fuentes de forma nativa al momento de compilar
impact: LOW
impactDescription: fuentes disponibles al iniciar, sin carga asíncrona
tags: fonts, expo, performance, config-plugin
---

## Usar el config plugin de Expo para cargar fuentes

Usar el config plugin de `expo-font` para incrustar las fuentes al momento de compilar, en lugar de
`useFonts` o `Font.loadAsync`. Las fuentes incrustadas son más eficientes.

**Incorrecto (carga asíncrona de fuentes):**

```tsx
import { useFonts } from 'expo-font'
import { Text, View } from 'react-native'

function App() {
  const [fontsLoaded] = useFonts({
    'Geist-Bold': require('./assets/fonts/Geist-Bold.otf'),
  })

  if (!fontsLoaded) {
    return null
  }

  return (
    <View>
      <Text style={{ fontFamily: 'Geist-Bold' }}>Hola</Text>
    </View>
  )
}
```

**Correcto (config plugin, fuentes incrustadas al compilar):**

```json
// app.json
{
  "expo": {
    "plugins": [
      [
        "expo-font",
        {
          "fonts": ["./assets/fonts/Geist-Bold.otf"]
        }
      ]
    ]
  }
}
```

```tsx
import { Text, View } from 'react-native'

function App() {
  // No hace falta estado de carga: la fuente ya está disponible
  return (
    <View>
      <Text style={{ fontFamily: 'Geist-Bold' }}>Hola</Text>
    </View>
  )
}
```

Después de agregar fuentes al config plugin, ejecutar `npx expo prebuild` y recompilar la
app nativa.

Referencia:
[Documentación de Expo Font](https://docs.expo.dev/versions/latest/sdk/font/)
