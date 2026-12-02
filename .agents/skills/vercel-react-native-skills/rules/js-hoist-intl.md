---
title: Subir (hoist) la creación de formateadores Intl
impact: LOW
impactDescription: evita recrear objetos costosos
tags: javascript, intl, optimization, memoization
---

## Subir (hoist) la creación de formateadores Intl

No crear `Intl.DateTimeFormat`, `Intl.NumberFormat` ni
`Intl.RelativeTimeFormat` dentro del render ni de bucles. Instanciarlos es costoso.
Subirlos al alcance del módulo cuando el locale y las opciones son estáticos.

**Incorrecto (un formateador nuevo en cada render):**

```tsx
function Price({ amount }: { amount: number }) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  })
  return <Text>{formatter.format(amount)}</Text>
}
```

**Correcto (subido al alcance del módulo):**

```tsx
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function Price({ amount }: { amount: number }) {
  return <Text>{currencyFormatter.format(amount)}</Text>
}
```

**Para locales dinámicos, memoizar:**

```tsx
const dateFormatter = useMemo(
  () => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }),
  [locale]
)
```

**Formateadores comunes para subir:**

```tsx
// Formateadores a nivel de módulo
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const timeFormatter = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' })
const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent' })
const relativeFormatter = new Intl.RelativeTimeFormat('en-US', {
  numeric: 'auto',
})
```

Crear objetos `Intl` es bastante más costoso que un `RegExp` o un objeto simple:
cada instanciación procesa los datos del locale y construye tablas de búsqueda internas.
