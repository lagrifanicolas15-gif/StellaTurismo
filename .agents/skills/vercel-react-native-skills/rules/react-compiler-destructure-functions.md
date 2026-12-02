---
title: Desestructurar funciones temprano en el render (React Compiler)
impact: HIGH
impactDescription: referencias estables, menos re-renders
tags: rerender, hooks, performance, react-compiler
---

## Desestructurar funciones temprano en el render

Esta regla solo aplica si usás React Compiler.

Desestructurar las funciones de los hooks al inicio del scope de render. Nunca acceder con punto
a los objetos para llamar funciones. Las funciones desestructuradas son referencias estables; acceder
con punto crea referencias nuevas y rompe la memoización.

**Incorrecto (acceso con punto al objeto):**

```tsx
import { useRouter } from 'expo-router'

function SaveButton(props) {
  const router = useRouter()

  // malo: react-compiler va a usar como clave de caché "props" y "router", que son objetos que cambian en cada render
  const handlePress = () => {
    props.onSave()
    router.push('/success') // referencia inestable
  }

  return <Button onPress={handlePress}>Guardar</Button>
}
```

**Correcto (desestructurar temprano):**

```tsx
import { useRouter } from 'expo-router'

function SaveButton({ onSave }) {
  const { push } = useRouter()

  // bien: react-compiler va a usar como clave push y onSave
  const handlePress = () => {
    onSave()
    push('/success') // referencia estable
  }

  return <Button onPress={handlePress}>Guardar</Button>
}
```
