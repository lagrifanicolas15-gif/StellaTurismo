---
title: Nunca usar && con valores potencialmente falsy
impact: CRITICAL
impactDescription: evita un crash en producción
tags: rendering, conditional, jsx, crash
---

## Nunca usar && con valores potencialmente falsy

Nunca usar `{value && <Component />}` cuando `value` puede ser un string vacío o `0`.
Son falsy pero renderizables en JSX: React Native intentará renderizarlos como texto fuera de un
componente `<Text>`, lo que provoca un crash fatal en producción.

**Incorrecto (crashea si count es 0 o name es ""):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {name && <Text>{name}</Text>}
      {count && <Text>{count} ítems</Text>}
    </View>
  )
}
// Si name="" o count=0, se renderiza el valor falsy → crash
```

**Correcto (ternario con null):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {name ? <Text>{name}</Text> : null}
      {count ? <Text>{count} ítems</Text> : null}
    </View>
  )
}
```

**Correcto (conversión explícita a booleano):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {!!name && <Text>{name}</Text>}
      {!!count && <Text>{count} ítems</Text>}
    </View>
  )
}
```

**Mejor (retorno temprano):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  if (!name) return null

  return (
    <View>
      <Text>{name}</Text>
      {count > 0 ? <Text>{count} ítems</Text> : null}
    </View>
  )
}
```

Los retornos tempranos son lo más claro. Cuando uses condicionales en línea, preferir el
ternario o las comparaciones booleanas explícitas.

**Regla de lint:** habilitar `react/jsx-no-leaked-render` de
[eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/jsx-no-leaked-render.md)
para detectar esto automáticamente.
