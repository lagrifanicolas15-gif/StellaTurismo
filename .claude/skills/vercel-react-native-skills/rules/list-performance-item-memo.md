---
title: Pasar primitivos a los ítems de lista para la memoización
impact: HIGH
impactDescription: permite una comparación efectiva con memo()
tags: lists, performance, memo, primitives
---

## Pasar primitivos a los ítems de lista para la memoización

Cuando sea posible, pasar solo valores primitivos (strings, números, booleanos) como props
a los componentes de ítem de lista. Los primitivos permiten que la comparación superficial de
`memo()` funcione correctamente, omitiendo los re-renders cuando los valores no cambiaron.

**Incorrecto (un prop de objeto requiere comparación profunda):**

```tsx
type User = { id: string; name: string; email: string; avatar: string }

const UserRow = memo(function UserRow({ user }: { user: User }) {
  // memo() compara user por referencia, no por valor
  // Si el padre crea un objeto user nuevo, esto re-renderiza aunque los datos sean los mismos
  return <Text>{user.name}</Text>
})

renderItem={({ item }) => <UserRow user={item} />}
```

Esto todavía se puede optimizar, pero es más difícil de memoizar correctamente.

**Correcto (props primitivas habilitan la comparación superficial):**

```tsx
const UserRow = memo(function UserRow({
  id,
  name,
  email,
}: {
  id: string
  name: string
  email: string
}) {
  // memo() compara cada primitivo directamente
  // Re-renderiza solo si id, name o email cambiaron de verdad
  return <Text>{name}</Text>
})

renderItem={({ item }) => (
  <UserRow id={item.id} name={item.name} email={item.email} />
)}
```

**Pasar solo lo que se necesita:**

```tsx
// Incorrecto: pasar el item entero cuando solo se necesita el nombre
<UserRow user={item} />

// Correcto: pasar solo los campos que usa el componente
<UserRow name={item.name} avatarUrl={item.avatar} />
```

**Para los callbacks, subirlos o usar el ID del ítem:**

```tsx
// Incorrecto: la función en línea crea una referencia nueva
<UserRow name={item.name} onPress={() => handlePress(item.id)} />

// Correcto: pasar el ID y manejarlo en el hijo
<UserRow id={item.id} name={item.name} />

const UserRow = memo(function UserRow({ id, name }: Props) {
  const handlePress = useCallback(() => {
    // usar id aquí
  }, [id])
  return <Pressable onPress={handlePress}><Text>{name}</Text></Pressable>
})
```

Las props primitivas hacen que la memoización sea predecible y efectiva.

**Nota:** Si tenés React Compiler habilitado, no necesitás usar `memo()` ni `useCallback()`,
pero las referencias de los objetos siguen aplicando.
