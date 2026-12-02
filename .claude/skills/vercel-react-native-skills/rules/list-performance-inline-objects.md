---
title: Evitar objetos en línea dentro de renderItem
impact: HIGH
impactDescription: evita re-renders innecesarios de los ítems memoizados
tags: lists, performance, flatlist, virtualization, memo
---

## Evitar objetos en línea dentro de renderItem

No crear objetos nuevos dentro de `renderItem` para pasarlos como props. Los objetos en línea
generan referencias nuevas en cada render, rompiendo la memoización. En su lugar, pasar
valores primitivos directamente desde `item`.

**Incorrecto (un objeto en línea rompe la memoización):**

```tsx
function UserList({ users }: { users: User[] }) {
  return (
    <LegendList
      data={users}
      renderItem={({ item }) => (
        <UserRow
          // Malo: objeto nuevo en cada render
          user={{ id: item.id, name: item.name, avatar: item.avatar }}
        />
      )}
    />
  )
}
```

**Incorrecto (objeto de estilo en línea):**

```tsx
renderItem={({ item }) => (
  <UserRow
    name={item.name}
    // Malo: objeto de estilo nuevo en cada render
    style={{ backgroundColor: item.isActive ? 'green' : 'gray' }}
  />
)}
```

**Correcto (pasar el item directamente o primitivos):**

```tsx
function UserList({ users }: { users: User[] }) {
  return (
    <LegendList
      data={users}
      renderItem={({ item }) => (
        // Bien: pasar el item directamente
        <UserRow user={item} />
      )}
    />
  )
}
```

**Correcto (pasar primitivos y derivar dentro del hijo):**

```tsx
renderItem={({ item }) => (
  <UserRow
    id={item.id}
    name={item.name}
    isActive={item.isActive}
  />
)}

const UserRow = memo(function UserRow({ id, name, isActive }: Props) {
  // Bien: derivar el estilo dentro del componente memoizado
  const backgroundColor = isActive ? 'green' : 'gray'
  return <View style={[styles.row, { backgroundColor }]}>{/* ... */}</View>
})
```

**Correcto (subir los estilos estáticos al alcance del módulo):**

```tsx
const activeStyle = { backgroundColor: 'green' }
const inactiveStyle = { backgroundColor: 'gray' }

renderItem={({ item }) => (
  <UserRow
    name={item.name}
    // Bien: referencias estables
    style={item.isActive ? activeStyle : inactiveStyle}
  />
)}
```

Pasar primitivos o referencias estables permite que `memo()` omita los re-renders cuando
los valores reales no cambiaron.

**Nota:** Si tenés React Compiler habilitado, él se encarga de la memoización automáticamente
y estas optimizaciones manuales cobran menos importancia.
