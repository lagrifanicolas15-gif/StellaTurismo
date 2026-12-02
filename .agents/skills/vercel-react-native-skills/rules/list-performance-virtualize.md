---
title: Usar un virtualizador de listas para cualquier lista
impact: HIGH
impactDescription: menos memoria, montajes más rápidos
tags: lists, performance, virtualization, scrollview
---

## Usar un virtualizador de listas para cualquier lista

Usar un virtualizador de listas como LegendList o FlashList en lugar de ScrollView con
hijos mapeados, incluso para listas cortas. Los virtualizadores solo renderizan los ítems visibles,
lo que reduce el uso de memoria y el tiempo de montaje. ScrollView renderiza todos los hijos de
entrada, lo que se vuelve costoso muy rápido.

**Incorrecto (ScrollView renderiza todos los ítems a la vez):**

```tsx
function Feed({ items }: { items: Item[] }) {
  return (
    <ScrollView>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </ScrollView>
  )
}
// 50 ítems = 50 componentes montados, aunque solo se vean 10
```

**Correcto (el virtualizador renderiza solo los ítems visibles):**

```tsx
import { LegendList } from '@legendapp/list'

function Feed({ items }: { items: Item[] }) {
  return (
    <LegendList
      data={items}
      // si no usás React Compiler, envolvé estos valores con useCallback
      renderItem={({ item }) => <ItemCard item={item} />}
      keyExtractor={(item) => item.id}
      estimatedItemSize={80}
    />
  )
}
// Solo ~10-15 ítems visibles montados a la vez
```

**Alternativa (FlashList):**

```tsx
import { FlashList } from '@shopify/flash-list'

function Feed({ items }: { items: Item[] }) {
  return (
    <FlashList
      data={items}
      // si no usás React Compiler, envolvé estos valores con useCallback
      renderItem={({ item }) => <ItemCard item={item} />}
      keyExtractor={(item) => item.id}
    />
  )
}
```

Los beneficios aplican a cualquier pantalla con contenido desplazable: perfiles, ajustes,
feeds, resultados de búsqueda. Por defecto, usar virtualización.
