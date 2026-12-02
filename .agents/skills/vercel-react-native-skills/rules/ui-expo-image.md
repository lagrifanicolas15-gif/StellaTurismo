---
title: Usar expo-image para imágenes optimizadas
impact: HIGH
impactDescription: eficiencia de memoria, caché, placeholders blurhash, carga progresiva
tags: images, performance, expo-image, ui
---

## Usar expo-image para imágenes optimizadas

Usar `expo-image` en lugar del `Image` de React Native. Ofrece caché eficiente en memoria,
placeholders blurhash, carga progresiva y mejor rendimiento en las listas.

**Incorrecto (Image de React Native):**

```tsx
import { Image } from 'react-native'

function Avatar({ url }: { url: string }) {
  return <Image source={{ uri: url }} style={styles.avatar} />
}
```

**Correcto (expo-image):**

```tsx
import { Image } from 'expo-image'

function Avatar({ url }: { url: string }) {
  return <Image source={{ uri: url }} style={styles.avatar} />
}
```

**Con placeholder blurhash:**

```tsx
<Image
  source={{ uri: url }}
  placeholder={{ blurhash: 'LGF5]+Yk^6#M@-5c,1J5@[or[Q6.' }}
  contentFit="cover"
  transition={200}
  style={styles.image}
/>
```

**Con prioridad y caché:**

```tsx
<Image
  source={{ uri: url }}
  priority="high"
  cachePolicy="memory-disk"
  style={styles.hero}
/>
```

**Props clave:**

- `placeholder` — Blurhash o miniatura mientras carga
- `contentFit` — `cover`, `contain`, `fill`, `scale-down`
- `transition` — Duración del fundido de entrada (ms)
- `priority` — `low`, `normal`, `high`
- `cachePolicy` — `memory`, `disk`, `memory-disk`, `none`
- `recyclingKey` — Clave única para el reciclado en listas

Para multiplataforma (web + nativo), usar `SolitoImage` de `solito/image`, que usa `expo-image` por debajo.

Referencia: [expo-image](https://docs.expo.dev/versions/latest/sdk/image/)
