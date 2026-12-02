---
title: Usar contentInset para el espaciado dinámico del ScrollView
impact: LOW
impactDescription: actualizaciones más fluidas, sin recálculo de layout
tags: scrollview, layout, contentInset, performance
---

## Usar contentInset para el espaciado dinámico del ScrollView

Cuando haya que agregar espacio arriba o abajo de un ScrollView que puede cambiar (teclado,
barras de herramientas, contenido dinámico), usar `contentInset` en lugar de padding. Cambiar
`contentInset` no dispara un recálculo de layout: ajusta el área de scroll sin volver a renderizar el contenido.

**Incorrecto (el padding provoca recálculo de layout):**

```tsx
function Feed({ bottomOffset }: { bottomOffset: number }) {
  return (
    <ScrollView contentContainerStyle={{ paddingBottom: bottomOffset }}>
      {children}
    </ScrollView>
  )
}
// Cambiar bottomOffset dispara un recálculo completo de layout
```

**Correcto (contentInset para espaciado dinámico):**

```tsx
function Feed({ bottomOffset }: { bottomOffset: number }) {
  return (
    <ScrollView
      contentInset={{ bottom: bottomOffset }}
      scrollIndicatorInsets={{ bottom: bottomOffset }}
    >
      {children}
    </ScrollView>
  )
}
// Cambiar bottomOffset solo ajusta los límites del scroll
```

Usar `scrollIndicatorInsets` junto con `contentInset` para que el indicador de scroll quede
alineado. Para un espaciado estático que nunca cambia, el padding está bien.
