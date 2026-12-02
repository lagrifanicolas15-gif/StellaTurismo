---
title: Usar .get() y .set() en los shared values de Reanimated (no .value)
impact: LOW
impactDescription: necesario para la compatibilidad con React Compiler
tags: reanimated, react-compiler, shared-values
---

## Usar .get() y .set() en los shared values con React Compiler

Con React Compiler habilitado, usar `.get()` y `.set()` en lugar de leer o escribir
`.value` directamente en los shared values de Reanimated. El compilador no puede rastrear el acceso
a propiedades: los métodos explícitos garantizan el comportamiento correcto.

**Incorrecto (se rompe con React Compiler):**

```tsx
import { useSharedValue } from 'react-native-reanimated'

function Counter() {
  const count = useSharedValue(0)

  const increment = () => {
    count.value = count.value + 1 // saca el código del react compiler
  }

  return <Button onPress={increment} title={`Contador: ${count.value}`} />
}
```

**Correcto (compatible con React Compiler):**

```tsx
import { useSharedValue } from 'react-native-reanimated'

function Counter() {
  const count = useSharedValue(0)

  const increment = () => {
    count.set(count.get() + 1)
  }

  return <Button onPress={increment} title={`Contador: ${count.get()}`} />
}
```

Ver la
[documentación de Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue/#react-compiler-support)
para más detalles.
