---
title: Mantener los ítems de lista livianos
impact: HIGH
impactDescription: reduce el tiempo de render de los ítems visibles durante el scroll
tags: lists, performance, virtualization, hooks
---

## Mantener los ítems de lista livianos

Los ítems de lista deben ser lo más baratos posible de renderizar. Minimizar los hooks, evitar
consultas y limitar el acceso a React Context. Las listas virtualizadas renderizan muchos ítems
durante el scroll: los ítems costosos provocan saltos.

**Incorrecto (ítem de lista pesado):**

```tsx
function ProductRow({ id }: { id: string }) {
  // Malo: consulta dentro del ítem de lista
  const { data: product } = useQuery(['product', id], () => fetchProduct(id))
  // Malo: múltiples accesos a context
  const theme = useContext(ThemeContext)
  const user = useContext(UserContext)
  const cart = useContext(CartContext)
  // Malo: cálculo costoso
  const recommendations = useMemo(
    () => computeRecommendations(product),
    [product]
  )

  return <View>{/* ... */}</View>
}
```

**Correcto (ítem de lista liviano):**

```tsx
function ProductRow({ name, price, imageUrl }: Props) {
  // Bien: recibe solo primitivos, pocos hooks
  return (
    <View>
      <Image source={{ uri: imageUrl }} />
      <Text>{name}</Text>
      <Text>{price}</Text>
    </View>
  )
}
```

**Mover la carga de datos al padre:**

```tsx
// El padre carga todos los datos una sola vez
function ProductList() {
  const { data: products } = useQuery(['products'], fetchProducts)

  return (
    <LegendList
      data={products}
      renderItem={({ item }) => (
        <ProductRow name={item.name} price={item.price} imageUrl={item.image} />
      )}
    />
  )
}
```

**Para valores compartidos, usar selectores de Zustand en lugar de Context:**

```tsx
// Incorrecto: Context provoca un re-render cuando cambia cualquier valor del carrito
function ProductRow({ id, name }: Props) {
  const { items } = useContext(CartContext)
  const inCart = items.includes(id)
  // ...
}

// Correcto: el selector de Zustand solo re-renderiza cuando cambia este valor puntual
function ProductRow({ id, name }: Props) {
  // usar Set.has (creado una sola vez en la raíz) en lugar de Array.includes()
  const inCart = useCartStore((s) => s.items.has(id))
  // ...
}
```

**Pautas para los ítems de lista:**

- Sin consultas ni carga de datos
- Sin cálculos costosos (moverlos al padre o memoizarlos a nivel del padre)
- Preferir selectores de Zustand sobre React Context
- Minimizar los hooks useState/useEffect
- Pasar los valores ya calculados como props

El objetivo: los ítems de lista deben ser funciones de render simples que reciben props y
devuelven JSX.
