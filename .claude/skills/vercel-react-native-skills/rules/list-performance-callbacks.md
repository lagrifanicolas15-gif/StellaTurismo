---
title: Subir los callbacks a la raíz de las listas
impact: MEDIUM
impactDescription: menos re-renders y listas más rápidas
tags: tag1, tag2
---

## Rendimiento de listas: callbacks

**Impacto: ALTO (menos re-renders y listas más rápidas)**

Al pasar funciones callback a los ítems de una lista, crear una sola instancia del
callback en la raíz de la lista. Luego, los ítems deben llamarlo con un identificador único.

**Incorrecto (crea un callback nuevo en cada render):**

```typescript
return (
  <LegendList
    renderItem={({ item }) => {
      // malo: crea un callback nuevo en cada render
      const onPress = () => handlePress(item.id)
      return <Item key={item.id} item={item} onPress={onPress} />
    }}
  />
)
```

**Correcto (una sola instancia de función pasada a cada ítem):**

```typescript
const onPress = useCallback(() => handlePress(item.id), [handlePress, item.id])

return (
  <LegendList
    renderItem={({ item }) => (
      <Item key={item.id} item={item} onPress={onPress} />
    )}
  />
)
```

Referencia: [Enlace a documentación o recurso](https://example.com)
