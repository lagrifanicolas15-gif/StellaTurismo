---
title: Optimizar el rendimiento de listas con referencias de objetos estables
impact: CRITICAL
impactDescription: la virtualización depende de la estabilidad de las referencias
tags: lists, performance, flatlist, virtualization
---

## Optimizar el rendimiento de listas con referencias de objetos estables

No mapear ni filtrar los datos antes de pasarlos a listas virtualizadas. La virtualización
depende de la estabilidad de las referencias de los objetos para saber qué cambió: las referencias
nuevas provocan el re-render completo de todos los ítems visibles. Intentar evitar renders frecuentes
a nivel del componente padre de la lista.

Cuando sea necesario, usar selectores de contexto dentro de los ítems de la lista.

**Incorrecto (crea referencias de objetos nuevas en cada pulsación de tecla):**

```tsx
function DomainSearch() {
  const { keyword, setKeyword } = useKeywordZustandState()
  const { data: tlds } = useTlds()

  // Malo: crea objetos nuevos en cada render, re-parentando toda la lista en cada tecla
  const domains = tlds.map((tld) => ({
    domain: `${keyword}.${tld.name}`,
    tld: tld.name,
    price: tld.price,
  }))

  return (
    <>
      <TextInput value={keyword} onChangeText={setKeyword} />
      <LegendList
        data={domains}
        renderItem={({ item }) => <DomainItem item={item} keyword={keyword} />}
      />
    </>
  )
}
```

**Correcto (referencias estables, transformar dentro de los ítems):**

```tsx
const renderItem = ({ item }) => <DomainItem tld={item} />

function DomainSearch() {
  const { data: tlds } = useTlds()

  return (
    <LegendList
      // bien: mientras los datos sean estables, LegendList no re-renderiza toda la lista
      data={tlds}
      renderItem={renderItem}
    />
  )
}

function DomainItem({ tld }: { tld: Tld }) {
  // bien: transformar dentro de los ítems, y no pasar el dato dinámico como prop
  // bien: usar una función selectora de zustand que devuelva un string estable
  const domain = useKeywordZustandState((s) => s.keyword + '.' + tld.name)
  return <Text>{domain}</Text>
}
```

**Actualizar la referencia del array padre:**

Crear una nueva instancia de array puede estar bien, siempre que las referencias de sus
objetos internos sean estables. Por ejemplo, si ordenás una lista de objetos:

```tsx
// bien: crea una nueva instancia de array sin mutar los objetos internos
// bien: la referencia del array padre no se ve afectada al escribir y actualizar "keyword"
const sortedTlds = tlds.toSorted((a, b) => a.name.localeCompare(b.name))

return <LegendList data={sortedTlds} renderItem={renderItem} />
```

Aunque esto crea una nueva instancia de array `sortedTlds`, las referencias
de los objetos internos son estables.

**Con zustand para datos dinámicos (evita re-renders del padre):**

```tsx
const useSearchStore = create<{ keyword: string }>(() => ({ keyword: '' }))

function DomainSearch() {
  const { data: tlds } = useTlds()

  return (
    <>
      <SearchInput />
      <LegendList
        data={tlds}
        // si no estás usando React Compiler, envolvé renderItem con useCallback
        renderItem={({ item }) => <DomainItem tld={item} />}
      />
    </>
  )
}

function DomainItem({ tld }: { tld: Tld }) {
  // Seleccionar solo lo que necesitás: el componente solo re-renderiza cuando cambia keyword
  const keyword = useSearchStore((s) => s.keyword)
  const domain = `${keyword}.${tld.name}`
  return <Text>{domain}</Text>
}
```

Ahora la virtualización puede omitir los ítems que no cambiaron al escribir. Solo los ítems
visibles (~20) se re-renderizan en cada tecla, en lugar del padre.

**Derivar estado dentro de los ítems según datos del padre (evita re-renders del padre):**

Para componentes donde el dato es condicional según el estado del padre, este patrón es aún más
importante. Por ejemplo, si verificás si un ítem está en favoritos, al alternar favoritos solo
se re-renderiza un componente si el propio ítem es quien accede al estado, en lugar del padre:

```tsx
function DomainItemFavoriteButton({ tld }: { tld: Tld }) {
  const isFavorited = useFavoritesStore((s) => s.favorites.has(tld.id))
  return <TldFavoriteButton isFavorited={isFavorited} />
}
```

Nota: si usás React Compiler, podés leer valores de React Context directamente dentro de los
ítems de la lista. Aunque es un poco más lento que usar un selector de Zustand en la mayoría de los
casos, el efecto puede ser despreciable.
