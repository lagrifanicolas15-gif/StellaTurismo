---
title: Usar tipos de ítem para listas heterogéneas
impact: HIGH
impactDescription: reciclado eficiente, menos thrashing de layout
tags: list, performance, recycling, heterogeneous, LegendList
---

## Usar tipos de ítem para listas heterogéneas

Cuando una lista tiene distintos diseños de ítem (mensajes, imágenes, encabezados, etc.), usar un
campo `type` en cada ítem y pasar `getItemType` a la lista. Así los ítems van a grupos de reciclado
separados, y un componente de mensaje nunca se recicla como un componente de imagen.

**Incorrecto (un solo componente con condicionales):**

```tsx
type Item = { id: string; text?: string; imageUrl?: string; isHeader?: boolean }

function ListItem({ item }: { item: Item }) {
  if (item.isHeader) {
    return <HeaderItem title={item.text} />
  }
  if (item.imageUrl) {
    return <ImageItem url={item.imageUrl} />
  }
  return <MessageItem text={item.text} />
}

function Feed({ items }: { items: Item[] }) {
  return (
    <LegendList
      data={items}
      renderItem={({ item }) => <ListItem item={item} />}
      recycleItems
    />
  )
}
```

**Correcto (ítems tipados con componentes separados):**

```tsx
type HeaderItem = { id: string; type: 'header'; title: string }
type MessageItem = { id: string; type: 'message'; text: string }
type ImageItem = { id: string; type: 'image'; url: string }
type FeedItem = HeaderItem | MessageItem | ImageItem

function Feed({ items }: { items: FeedItem[] }) {
  return (
    <LegendList
      data={items}
      keyExtractor={(item) => item.id}
      getItemType={(item) => item.type}
      renderItem={({ item }) => {
        switch (item.type) {
          case 'header':
            return <SectionHeader title={item.title} />
          case 'message':
            return <MessageRow text={item.text} />
          case 'image':
            return <ImageRow url={item.url} />
        }
      }}
      recycleItems
    />
  )
}
```

**Por qué importa:**

- **Eficiencia de reciclado**: los ítems del mismo tipo comparten un grupo de reciclado
- **Sin thrashing de layout**: un encabezado nunca se recicla como una celda de imagen
- **Seguridad de tipos**: TypeScript puede acotar el tipo del ítem en cada rama
- **Mejor estimación de tamaño**: usar `getEstimatedItemSize` con `itemType` para
  estimaciones precisas por tipo

```tsx
<LegendList
  data={items}
  keyExtractor={(item) => item.id}
  getItemType={(item) => item.type}
  getEstimatedItemSize={(index, item, itemType) => {
    switch (itemType) {
      case 'header':
        return 48
      case 'message':
        return 72
      case 'image':
        return 300
      default:
        return 72
    }
  }}
  renderItem={({ item }) => {
    /* ... */
  }}
  recycleItems
/>
```

Referencia:
[LegendList getItemType](https://legendapp.com/open-source/list/api/props/#getitemtype-v2)
