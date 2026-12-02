---
title: Usar imágenes comprimidas en las listas
impact: HIGH
impactDescription: tiempos de carga más rápidos, menos memoria
tags: lists, images, performance, optimization
---

## Usar imágenes comprimidas en las listas

Siempre cargar imágenes comprimidas y de tamaño adecuado en las listas. Las imágenes en resolución
completa consumen demasiada memoria y provocan saltos en el scroll. Pedir miniaturas al servidor
o usar un CDN de imágenes con parámetros de redimensionado.

**Incorrecto (imágenes en resolución completa):**

```tsx
function ProductItem({ product }: { product: Product }) {
  return (
    <View>
      {/* Se carga una imagen de 4000x3000 para una miniatura de 100x100 */}
      <Image
        source={{ uri: product.imageUrl }}
        style={{ width: 100, height: 100 }}
      />
      <Text>{product.name}</Text>
    </View>
  )
}
```

**Correcto (pedir una imagen del tamaño adecuado):**

```tsx
function ProductItem({ product }: { product: Product }) {
  // Pedir una imagen de 200x200 (2x para pantallas retina)
  const thumbnailUrl = `${product.imageUrl}?w=200&h=200&fit=cover`

  return (
    <View>
      <Image
        source={{ uri: thumbnailUrl }}
        style={{ width: 100, height: 100 }}
        contentFit='cover'
      />
      <Text>{product.name}</Text>
    </View>
  )
}
```

Usar un componente de imagen optimizado con caché integrada y soporte de placeholder,
como `expo-image` o `SolitoImage` (que usa `expo-image` por debajo). Pedir las imágenes
a 2x el tamaño de visualización para pantallas retina.
