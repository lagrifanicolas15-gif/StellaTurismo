---
title: Minimizar variables de estado y derivar valores
impact: MEDIUM
impactDescription: menos re-renders, menos desincronización del estado
tags: state, derived-state, hooks, optimization
---

## Minimizar variables de estado y derivar valores

Usar la menor cantidad posible de variables de estado. Si un valor se puede calcular a partir del
estado o las props existentes, derivarlo durante el render en lugar de guardarlo en el estado.
El estado redundante provoca re-renders innecesarios y puede desincronizarse.

**Incorrecto (estado redundante):**

```tsx
function Cart({ items }: { items: Item[] }) {
  const [total, setTotal] = useState(0)
  const [itemCount, setItemCount] = useState(0)

  useEffect(() => {
    setTotal(items.reduce((sum, item) => sum + item.price, 0))
    setItemCount(items.length)
  }, [items])

  return (
    <View>
      <Text>{itemCount} ítems</Text>
      <Text>Total: ${total}</Text>
    </View>
  )
}
```

**Correcto (valores derivados):**

```tsx
function Cart({ items }: { items: Item[] }) {
  const total = items.reduce((sum, item) => sum + item.price, 0)
  const itemCount = items.length

  return (
    <View>
      <Text>{itemCount} ítems</Text>
      <Text>Total: ${total}</Text>
    </View>
  )
}
```

**Otro ejemplo:**

```tsx
// Incorrecto: guardar firstName, lastName Y fullName
const [firstName, setFirstName] = useState('')
const [lastName, setLastName] = useState('')
const [fullName, setFullName] = useState('')

// Correcto: derivar fullName
const [firstName, setFirstName] = useState('')
const [lastName, setLastName] = useState('')
const fullName = `${firstName} ${lastName}`
```

El estado debe ser la fuente de verdad mínima. Todo lo demás se deriva.

Referencia: [Elegir la estructura del estado](https://react.dev/learn/choosing-the-state-structure)
