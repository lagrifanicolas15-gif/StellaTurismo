# Skills de React Native

**Versión 1.0.0**  
Ingeniería  
Enero de 2026

> **Nota:**  
> Este documento está pensado principalmente para agentes y LLMs que deben seguirlo al mantener, generar o refactorizar bases de código de React Native. Las personas también pueden encontrarlo útil, pero las guías están optimizadas para la automatización y la consistencia en flujos de trabajo asistidos por IA.

---

## Resumen

Guía completa de optimización de rendimiento para aplicaciones de React Native, diseñada para agentes de IA y LLMs. Contiene más de 35 reglas en 13 categorías, priorizadas por impacto: desde las críticas (renderizado base, rendimiento de listas) hasta las incrementales (fuentes, imports). Cada regla incluye explicaciones detalladas, ejemplos reales que comparan implementaciones incorrectas y correctas, y métricas de impacto específicas para guiar la refactorización y la generación de código automatizadas.

---

## Tabla de contenidos

1. [Renderizado base](#1-renderizado-base) — **CRÍTICO**
   - 1.1 [Envolver strings en componentes Text](#11-envolver-strings-en-componentes-text)
   - 1.2 [Nunca usar && con valores potencialmente falsy](#12-nunca-usar--con-valores-potencialmente-falsy)
2. [Rendimiento de listas](#2-rendimiento-de-listas) — **ALTO**
   - 2.1 [Evitar objetos en línea dentro de renderItem](#21-evitar-objetos-en-línea-dentro-de-renderitem)
   - 2.2 [Mantener los ítems de lista livianos](#22-mantener-los-ítems-de-lista-livianos)
   - 2.3 [Optimizar el rendimiento de listas con referencias de objetos estables](#23-optimizar-el-rendimiento-de-listas-con-referencias-de-objetos-estables)
   - 2.4 [Pasar primitivos a los ítems de lista para la memoización](#24-pasar-primitivos-a-los-ítems-de-lista-para-la-memoización)
   - 2.5 [Rendimiento de listas: callbacks](#25-rendimiento-de-listas-callbacks)
   - 2.6 [Usar imágenes comprimidas en las listas](#26-usar-imágenes-comprimidas-en-las-listas)
   - 2.7 [Usar tipos de ítem para listas heterogéneas](#27-usar-tipos-de-ítem-para-listas-heterogéneas)
   - 2.8 [Usar un virtualizador de listas para cualquier lista](#28-usar-un-virtualizador-de-listas-para-cualquier-lista)
3. [Animación](#3-animación) — **ALTO**
   - 3.1 [Animar transform y opacity en lugar de propiedades de layout](#31-animar-transform-y-opacity-en-lugar-de-propiedades-de-layout)
   - 3.2 [Preferir useDerivedValue sobre useAnimatedReaction](#32-preferir-usederivedvalue-sobre-useanimatedreaction)
   - 3.3 [Usar GestureDetector para estados de pulsación animados](#33-usar-gesturedetector-para-estados-de-pulsación-animados)
4. [Rendimiento de scroll](#4-rendimiento-de-scroll) — **ALTO**
   - 4.1 [Nunca guardar la posición del scroll en useState](#41-nunca-guardar-la-posición-del-scroll-en-usestate)
5. [Navegación](#5-navegación) — **ALTO**
   - 5.1 [Usar navegadores nativos para la navegación](#51-usar-navegadores-nativos-para-la-navegación)
6. [Estado de React](#6-estado-de-react) — **MEDIO**
   - 6.1 [Minimizar variables de estado y derivar valores](#61-minimizar-variables-de-estado-y-derivar-valores)
   - 6.2 [Usar estado de respaldo en lugar de initialState](#62-usar-estado-de-respaldo-en-lugar-de-initialstate)
   - 6.3 [Usar updaters de dispatch para estado que depende del valor actual](#63-usar-updaters-de-dispatch-para-estado-que-depende-del-valor-actual)
7. [Arquitectura de estado](#7-arquitectura-de-estado) — **MEDIO**
   - 7.1 [El estado debe representar la verdad (ground truth)](#71-el-estado-debe-representar-la-verdad-ground-truth)
8. [React Compiler](#8-react-compiler) — **MEDIO**
   - 8.1 [Desestructurar funciones temprano en el render](#81-desestructurar-funciones-temprano-en-el-render)
   - 8.2 [Usar .get() y .set() en los shared values con React Compiler](#82-usar-get-y-set-en-los-shared-values-con-react-compiler)
9. [Interfaz de usuario](#9-interfaz-de-usuario) — **MEDIO**
   - 9.1 [Medir las dimensiones de las vistas](#91-medir-las-dimensiones-de-las-vistas)
   - 9.2 [Patrones modernos de estilos en React Native](#92-patrones-modernos-de-estilos-en-react-native)
   - 9.3 [Usar contentInset para el espaciado dinámico del ScrollView](#93-usar-contentinset-para-el-espaciado-dinámico-del-scrollview)
   - 9.4 [Usar contentInsetAdjustmentBehavior para las áreas seguras](#94-usar-contentinsetadjustmentbehavior-para-las-áreas-seguras)
   - 9.5 [Usar expo-image para imágenes optimizadas](#95-usar-expo-image-para-imágenes-optimizadas)
   - 9.6 [Usar Galeria para galerías de imágenes y lightbox](#96-usar-galeria-para-galerías-de-imágenes-y-lightbox)
   - 9.7 [Usar menús nativos para desplegables y menús contextuales](#97-usar-menús-nativos-para-desplegables-y-menús-contextuales)
   - 9.8 [Usar modales nativos en lugar de bottom sheets basados en JS](#98-usar-modales-nativos-en-lugar-de-bottom-sheets-basados-en-js)
   - 9.9 [Usar Pressable en lugar de componentes Touchable](#99-usar-pressable-en-lugar-de-componentes-touchable)
10. [Design system](#10-design-system) — **MEDIO**
   - 10.1 [Usar componentes compuestos en lugar de children polimórficos](#101-usar-componentes-compuestos-en-lugar-de-children-polimórficos)
11. [Monorepo](#11-monorepo) — **BAJO**
   - 11.1 [Instalar las dependencias nativas en el directorio de la app](#111-instalar-las-dependencias-nativas-en-el-directorio-de-la-app)
   - 11.2 [Usar una sola versión de cada dependencia en el monorepo](#112-usar-una-sola-versión-de-cada-dependencia-en-el-monorepo)
12. [Dependencias de terceros](#12-dependencias-de-terceros) — **BAJO**
   - 12.1 [Importar desde la carpeta del design system](#121-importar-desde-la-carpeta-del-design-system)
13. [JavaScript](#13-javascript) — **BAJO**
   - 13.1 [Subir (hoist) la creación de formateadores Intl](#131-subir-hoist-la-creación-de-formateadores-intl)
14. [Fuentes](#14-fuentes) — **BAJO**
   - 14.1 [Usar el config plugin de Expo para cargar fuentes](#141-usar-el-config-plugin-de-expo-para-cargar-fuentes)

---

## 1. Renderizado base

**Impacto: CRÍTICO**

Reglas fundamentales de renderizado en React Native. Las violaciones causan crashes en tiempo de ejecución o UI rota.

### 1.1 Envolver strings en componentes Text

**Impacto: CRÍTICO (evita crashes en tiempo de ejecución)**

Los strings deben renderizarse dentro de `<Text>`. React Native crashea si un string es
hijo directo de `<View>`.

**Incorrecto (crashea):**

```tsx
import { View } from 'react-native'

function Greeting({ name }: { name: string }) {
  return <View>Hola, {name}!</View>
}
// Error: Text strings must be rendered within a <Text> component.
```

**Correcto:**

```tsx
import { View, Text } from 'react-native'

function Greeting({ name }: { name: string }) {
  return (
    <View>
      <Text>Hola, {name}!</Text>
    </View>
  )
}
```

### 1.2 Nunca usar && con valores potencialmente falsy

**Impacto: CRÍTICO (evita un crash en producción)**

Nunca usar `{value && <Component />}` cuando `value` puede ser un string vacío o `0`.
Son falsy pero renderizables en JSX: React Native intentará renderizarlos como texto fuera de un
componente `<Text>`, lo que provoca un crash fatal en producción.

**Incorrecto (crashea si count es 0 o name es ""):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {name && <Text>{name}</Text>}
      {count && <Text>{count} ítems</Text>}
    </View>
  )
}
// Si name="" o count=0, se renderiza el valor falsy → crash
```

**Correcto (ternario con null):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {name ? <Text>{name}</Text> : null}
      {count ? <Text>{count} ítems</Text> : null}
    </View>
  )
}
```

**Correcto (conversión explícita a booleano):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  return (
    <View>
      {!!name && <Text>{name}</Text>}
      {!!count && <Text>{count} ítems</Text>}
    </View>
  )
}
```

**Mejor (retorno temprano):**

```tsx
function Profile({ name, count }: { name: string; count: number }) {
  if (!name) return null

  return (
    <View>
      <Text>{name}</Text>
      {count > 0 ? <Text>{count} ítems</Text> : null}
    </View>
  )
}
```

Los retornos tempranos son lo más claro. Cuando uses condicionales en línea, preferir el
ternario o las comparaciones booleanas explícitas.

**Regla de lint:** habilitar `react/jsx-no-leaked-render` de
[eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react/blob/master/docs/rules/jsx-no-leaked-render.md)
para detectar esto automáticamente.

---

## 2. Rendimiento de listas

**Impacto: ALTO**

Optimización de listas virtualizadas (FlatList, LegendList, FlashList) para un scroll fluido y actualizaciones rápidas.

### 2.1 Evitar objetos en línea dentro de renderItem

**Impacto: ALTO (evita re-renders innecesarios de los ítems memoizados)**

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

### 2.2 Mantener los ítems de lista livianos

**Impacto: ALTO (reduce el tiempo de render de los ítems visibles durante el scroll)**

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

### 2.3 Optimizar el rendimiento de listas con referencias de objetos estables

**Impacto: CRÍTICO (la virtualización depende de la estabilidad de las referencias)**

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

### 2.4 Pasar primitivos a los ítems de lista para la memoización

**Impacto: ALTO (permite una comparación efectiva con memo())**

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

### 2.5 Rendimiento de listas: callbacks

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

### 2.6 Usar imágenes comprimidas en las listas

**Impacto: ALTO (tiempos de carga más rápidos, menos memoria)**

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

### 2.7 Usar tipos de ítem para listas heterogéneas

**Impacto: ALTO (reciclado eficiente, menos thrashing de layout)**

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

### 2.8 Usar un virtualizador de listas para cualquier lista

**Impacto: ALTO (menos memoria, montajes más rápidos)**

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

---

## 3. Animación

**Impacto: ALTO**

Animaciones aceleradas por GPU, patrones de Reanimated y evitar el thrashing de renderizado durante los gestos.

### 3.1 Animar transform y opacity en lugar de propiedades de layout

**Impacto: ALTO (animaciones aceleradas por GPU, sin recálculo de layout)**

Evitar animar `width`, `height`, `top`, `left`, `margin` o `padding`. Estas propiedades disparan
un recálculo de layout en cada frame. En su lugar, usar `transform` (scale, translate) y
`opacity`, que se ejecutan en la GPU sin disparar layout.

**Incorrecto (anima height, dispara layout en cada frame):**

```tsx
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

function CollapsiblePanel({ expanded }: { expanded: boolean }) {
  const animatedStyle = useAnimatedStyle(() => ({
    height: withTiming(expanded ? 200 : 0), // dispara layout en cada frame
    overflow: 'hidden',
  }))

  return <Animated.View style={animatedStyle}>{children}</Animated.View>
}
```

**Correcto (anima scaleY, acelerado por GPU):**

```tsx
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

function CollapsiblePanel({ expanded }: { expanded: boolean }) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scaleY: withTiming(expanded ? 1 : 0) },
    ],
    opacity: withTiming(expanded ? 1 : 0),
  }))

  return (
    <Animated.View style={[{ height: 200, transformOrigin: 'top' }, animatedStyle]}>
      {children}
    </Animated.View>
  )
}
```

**Correcto (anima translateY para animaciones de deslizamiento):**

```tsx
import Animated, { useAnimatedStyle, withTiming } from 'react-native-reanimated'

function SlideIn({ visible }: { visible: boolean }) {
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: withTiming(visible ? 0 : 100) },
    ],
    opacity: withTiming(visible ? 1 : 0),
  }))

  return <Animated.View style={animatedStyle}>{children}</Animated.View>
}
```

Propiedades aceleradas por GPU: `transform` (translate, scale, rotate) y `opacity`. Todo lo demás dispara layout.

### 3.2 Preferir useDerivedValue sobre useAnimatedReaction

**Impacto: MEDIO (código más limpio, seguimiento automático de dependencias)**

Cuando se deriva un shared value a partir de otro, usar `useDerivedValue` en lugar de
`useAnimatedReaction`. Los valores derivados son declarativos, rastrean sus
dependencias automáticamente y devuelven un valor que se puede usar directamente.
Las reacciones animadas son para efectos secundarios, no para derivaciones.

**Incorrecto (useAnimatedReaction para derivar un valor):**

```tsx
import { useSharedValue, useAnimatedReaction } from 'react-native-reanimated'

function MyComponent() {
  const progress = useSharedValue(0)
  const opacity = useSharedValue(1)

  useAnimatedReaction(
    () => progress.value,
    (current) => {
      opacity.value = 1 - current
    }
  )

  // ...
}
```

**Correcto (useDerivedValue):**

```tsx
import { useSharedValue, useDerivedValue } from 'react-native-reanimated'

function MyComponent() {
  const progress = useSharedValue(0)

  const opacity = useDerivedValue(() => 1 - progress.get())

  // ...
}
```

Usar `useAnimatedReaction` solo para efectos secundarios que no producen un valor
(por ejemplo, disparar haptics, registrar logs o llamar a `runOnJS`).

Referencia:
[Reanimated useDerivedValue](https://docs.swmansion.com/react-native-reanimated/docs/core/useDerivedValue)

### 3.3 Usar GestureDetector para estados de pulsación animados

**Impacto: MEDIO (animaciones en el hilo de UI, feedback de pulsación más fluido)**

Para estados de pulsación animados (escala, opacidad al presionar), usar `GestureDetector` con
`Gesture.Tap()` y shared values en lugar de `onPressIn`/`onPressOut` de Pressable. Los
callbacks de gestos se ejecutan en el hilo de UI como worklets, sin ida y vuelta por el
hilo de JS para las animaciones de pulsación.

**Incorrecto (Pressable con callbacks en el hilo de JS):**

```tsx
import { Pressable } from 'react-native'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from 'react-native-reanimated'

function AnimatedButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1)

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Pressable
      onPress={onPress}
      onPressIn={() => (scale.value = withTiming(0.95))}
      onPressOut={() => (scale.value = withTiming(1))}
    >
      <Animated.View style={animatedStyle}>
        <Text>Presioná</Text>
      </Animated.View>
    </Pressable>
  )
}
```

**Correcto (GestureDetector con worklets en el hilo de UI):**

```tsx
import { Gesture, GestureDetector } from 'react-native-gesture-handler'
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated'

function AnimatedButton({ onPress }: { onPress: () => void }) {
  // Guardar el ESTADO de la pulsación (0 = no presionado, 1 = presionado)
  const pressed = useSharedValue(0)

  const tap = Gesture.Tap()
    .onBegin(() => {
      pressed.set(withTiming(1))
    })
    .onFinalize(() => {
      pressed.set(withTiming(0))
    })
    .onEnd(() => {
      runOnJS(onPress)()
    })

  // Derivar los valores visuales a partir del estado
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: interpolate(withTiming(pressed.get()), [0, 1], [1, 0.95]) },
    ],
  }))

  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={animatedStyle}>
        <Text>Presioná</Text>
      </Animated.View>
    </GestureDetector>
  )
}
```

Guardar el **estado** de la pulsación (0 o 1) y derivar la escala con `interpolate`.
Así el shared value sigue siendo la fuente de verdad. Usar `runOnJS` para llamar
funciones de JS desde worklets. Usar `.set()` y `.get()` para compatibilidad con React Compiler.

Referencia:
[Gesture Handler Tap Gesture](https://docs.swmansion.com/react-native-gesture-handler/docs/gestures/tap-gesture)

---

## 4. Rendimiento de scroll

**Impacto: ALTO**

Seguimiento de la posición del scroll sin causar thrashing de renderizado.

### 4.1 Nunca guardar la posición del scroll en useState

**Impacto: ALTO (evita el thrashing de renders durante el scroll)**

Nunca guardar la posición del scroll en `useState`. Los eventos de scroll se disparan muy
seguido: las actualizaciones de estado provocan thrashing de renders y frames perdidos. Usar un
shared value de Reanimated para animaciones o un ref para un seguimiento no reactivo.

**Incorrecto (useState provoca saltos):**

```tsx
import { useState } from 'react'
import {
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'

function Feed() {
  const [scrollY, setScrollY] = useState(0)

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrollY(e.nativeEvent.contentOffset.y) // re-renderiza en cada frame
  }

  return <ScrollView onScroll={onScroll} scrollEventThrottle={16} />
}
```

**Correcto (Reanimated para animaciones):**

```tsx
import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
} from 'react-native-reanimated'

function Feed() {
  const scrollY = useSharedValue(0)

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.value = e.contentOffset.y // corre en el hilo de UI, sin re-render
    },
  })

  return (
    <Animated.ScrollView
      onScroll={onScroll}
      // un número más alto rinde mejor, pero se dispara con menos frecuencia.
      // quitarlo si necesitás más precisión que rendimiento.
      scrollEventThrottle={16}
    />
  )
}
```

**Correcto (ref para un seguimiento no reactivo):**

```tsx
import { useRef } from 'react'
import {
  ScrollView,
  NativeSyntheticEvent,
  NativeScrollEvent,
} from 'react-native'

function Feed() {
  const scrollY = useRef(0)

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y // sin re-render
  }

  return <ScrollView onScroll={onScroll} scrollEventThrottle={16} />
}
```

---

## 5. Navegación

**Impacto: ALTO**

Uso de navegadores nativos para stack y tabs en lugar de alternativas basadas en JS.

### 5.1 Usar navegadores nativos para la navegación

**Impacto: ALTO (rendimiento nativo, UI acorde a cada plataforma)**

Usar siempre navegadores nativos en lugar de los basados en JS. Los navegadores nativos usan las
APIs de la plataforma (UINavigationController en iOS, Fragment en Android) para mejor rendimiento
y comportamiento nativo.

**Para stacks:** usar `@react-navigation/native-stack` o el stack por defecto de expo-router
(que usa native-stack). Evitar `@react-navigation/stack`.

**Para tabs:** usar `react-native-bottom-tabs` (nativo) o los tabs nativos de expo-router. Evitar
`@react-navigation/bottom-tabs` cuando importa la sensación nativa.

### Navegación con stack

**Incorrecto (navegador stack de JS):**

```tsx
import { createStackNavigator } from '@react-navigation/stack'

const Stack = createStackNavigator()

function App() {
  return (
    <Stack.Navigator>
      <Stack.Screen name='Home' component={HomeScreen} />
      <Stack.Screen name='Details' component={DetailsScreen} />
    </Stack.Navigator>
  )
}
```

**Correcto (stack nativo con react-navigation):**

```tsx
import { createNativeStackNavigator } from '@react-navigation/native-stack'

const Stack = createNativeStackNavigator()

function App() {
  return (
    <Stack.Navigator>
      <Stack.Screen name='Home' component={HomeScreen} />
      <Stack.Screen name='Details' component={DetailsScreen} />
    </Stack.Navigator>
  )
}
```

**Correcto (expo-router usa stack nativo por defecto):**

```tsx
// app/_layout.tsx
import { Stack } from 'expo-router'

export default function Layout() {
  return <Stack />
}
```

### Navegación con tabs

**Incorrecto (bottom tabs de JS):**

```tsx
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'

const Tab = createBottomTabNavigator()

function App() {
  return (
    <Tab.Navigator>
      <Tab.Screen name='Home' component={HomeScreen} />
      <Tab.Screen name='Settings' component={SettingsScreen} />
    </Tab.Navigator>
  )
}
```

**Correcto (bottom tabs nativos con react-navigation):**

```tsx
import { createNativeBottomTabNavigator } from '@bottom-tabs/react-navigation'

const Tab = createNativeBottomTabNavigator()

function App() {
  return (
    <Tab.Navigator>
      <Tab.Screen
        name='Home'
        component={HomeScreen}
        options={{
          tabBarIcon: () => ({ sfSymbol: 'house' }),
        }}
      />
      <Tab.Screen
        name='Settings'
        component={SettingsScreen}
        options={{
          tabBarIcon: () => ({ sfSymbol: 'gear' }),
        }}
      />
    </Tab.Navigator>
  )
}
```

**Correcto (tabs nativos de expo-router):**

```tsx
// app/(tabs)/_layout.tsx
import { NativeTabs } from 'expo-router/unstable-native-tabs'

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name='index'>
        <NativeTabs.Trigger.Label>Inicio</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf='house.fill' md='home' />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name='settings'>
        <NativeTabs.Trigger.Label>Ajustes</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf='gear' md='settings' />
      </NativeTabs.Trigger>
    </NativeTabs>
  )
}
```

En iOS, los tabs nativos activan automáticamente `contentInsetAdjustmentBehavior` en el primer
`ScrollView` en la raíz de cada pantalla de tab, para que el contenido se desplace bien detrás de
la barra de tabs translúcida. Si necesitás desactivarlo, usá `disableAutomaticContentInsets` en el
trigger.

### Preferir las opciones de header nativas sobre componentes personalizados

**Incorrecto (componente de header personalizado):**

```tsx
<Stack.Screen
  name='Profile'
  component={ProfileScreen}
  options={{
    header: () => <CustomHeader title='Perfil' />,
  }}
/>
```

**Correcto (opciones de header nativas):**

```tsx
<Stack.Screen
  name='Profile'
  component={ProfileScreen}
  options={{
    title: 'Perfil',
    headerLargeTitleEnabled: true,
    headerSearchBarOptions: {
      placeholder: 'Buscar',
    },
  }}
/>
```

Los headers nativos soportan automáticamente los títulos grandes de iOS, barras de búsqueda,
efectos de blur y un manejo correcto de las áreas seguras.

### Por qué navegadores nativos

- **Rendimiento**: las transiciones y gestos nativos corren en el hilo de UI
- **Comportamiento de plataforma**: títulos grandes automáticos en iOS, material design en Android
- **Integración con el sistema**: scroll al inicio al tocar el tab, evitar PiP, áreas seguras
  correctas
- **Accesibilidad**: las funciones de accesibilidad de la plataforma funcionan automáticamente

Referencias:

- [React Navigation Native Stack](https://reactnavigation.org/docs/native-stack-navigator)
- [React Native Bottom Tabs con React Navigation](https://oss.callstack.com/react-native-bottom-tabs/docs/guides/usage-with-react-navigation)
- [React Native Bottom Tabs con Expo Router](https://oss.callstack.com/react-native-bottom-tabs/docs/guides/usage-with-expo-router)
- [Expo Router Native Tabs](https://docs.expo.dev/router/advanced/native-tabs)

---

## 6. Estado de React

**Impacto: MEDIO**

Patrones para manejar el estado de React evitando closures obsoletos y re-renders innecesarios.

### 6.1 Minimizar variables de estado y derivar valores

**Impacto: MEDIO (menos re-renders, menos desincronización del estado)**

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

### 6.2 Usar estado de respaldo en lugar de initialState

**Impacto: MEDIO (respaldos reactivos sin sincronización)**

Usar `undefined` como estado inicial y el operador de fusión nula (`??`) para caer en los
valores del padre o del servidor. El estado representa solo la intención del usuario: `undefined`
significa "el usuario todavía no eligió". Así los respaldos son reactivos y se actualizan cuando
cambia la fuente, no solo en el primer render.

**Incorrecto (sincroniza el estado, pierde la reactividad):**

```tsx
type Props = { fallbackEnabled: boolean }

function Toggle({ fallbackEnabled }: Props) {
  const [enabled, setEnabled] = useState(defaultEnabled)
  // Si fallbackEnabled cambia, el estado queda obsoleto
  // El estado mezcla la intención del usuario con el valor por defecto

  return <Switch value={enabled} onValueChange={setEnabled} />
}
```

**Correcto (el estado es la intención del usuario, respaldo reactivo):**

```tsx
type Props = { fallbackEnabled: boolean }

function Toggle({ fallbackEnabled }: Props) {
  const [_enabled, setEnabled] = useState<boolean | undefined>(undefined)
  const enabled = _enabled ?? defaultEnabled
  // undefined = el usuario no lo tocó, se usa la prop como respaldo
  // Si defaultEnabled cambia, el componente lo refleja
  // Una vez que el usuario interactúa, su elección se mantiene

  return <Switch value={enabled} onValueChange={setEnabled} />
}
```

**Con datos del servidor:**

```tsx
function ProfileForm({ data }: { data: User }) {
  const [_theme, setTheme] = useState<string | undefined>(undefined)
  const theme = _theme ?? data.theme
  // Muestra el valor del servidor hasta que el usuario lo cambie
  // Al volver a pedir los datos, el respaldo se actualiza automáticamente

  return <ThemePicker value={theme} onChange={setTheme} />
}
```

### 6.3 Usar updaters de dispatch para estado que depende del valor actual

**Impacto: MEDIO (evita closures obsoletos y re-renders innecesarios)**

Cuando el siguiente estado depende del estado actual, usar un updater de dispatch
(`setState(prev => ...)`) en lugar de leer la variable de estado directamente en un
callback. Así se evitan los closures obsoletos y se compara siempre contra el valor más reciente.

**Incorrecto (lee el estado directamente):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  // size puede estar obsoleto dentro de este closure
  if (size?.width !== width || size?.height !== height) {
    setSize({ width, height })
  }
}
```

**Correcto (updater de dispatch):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize((prev) => {
    if (prev?.width === width && prev?.height === height) return prev
    return { width, height }
  })
}
```

Devolver el valor previo desde el updater omite el re-render.

Para estados primitivos no hace falta comparar valores antes de disparar un re-render.

**Incorrecto (comparación innecesaria para un estado primitivo):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize((prev) => (prev === width ? prev : width))
}
```

**Correcto (asigna el estado primitivo directamente):**

```tsx
const [size, setSize] = useState<Size | undefined>(undefined)

const onLayout = (e: LayoutChangeEvent) => {
  const { width, height } = e.nativeEvent.layout
  setSize(width)
}
```

Sin embargo, si el siguiente estado depende del estado actual, igual hay que usar un
updater de dispatch.

**Incorrecto (lee el estado directamente desde el callback):**

```tsx
const [count, setCount] = useState(0)

const onTap = () => {
  setCount(count + 1)
}
```

**Correcto (updater de dispatch):**

```tsx
const [count, setCount] = useState(0)

const onTap = () => {
  setCount((prev) => prev + 1)
}
```

---

## 7. Arquitectura de estado

**Impacto: MEDIO**

Principios de ground truth para las variables de estado y los valores derivados.

### 7.1 El estado debe representar la verdad (ground truth)

**Impacto: ALTO (lógica más limpia, depuración más fácil, una sola fuente de verdad)**

Las variables de estado (tanto `useState` de React como los shared values de Reanimated) deben
representar el estado real de algo (por ejemplo, `pressed`, `progress`, `isOpen`), no valores
visuales derivados (por ejemplo, `scale`, `opacity`, `translateY`). Derivar los valores visuales
del estado mediante cálculo o interpolación.

**Incorrecto (guardar la salida visual):**

```tsx
const scale = useSharedValue(1)

const tap = Gesture.Tap()
  .onBegin(() => {
    scale.set(withTiming(0.95))
  })
  .onFinalize(() => {
    scale.set(withTiming(1))
  })

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.get() }],
}))
```

**Correcto (guardar el estado, derivar lo visual):**

```tsx
const pressed = useSharedValue(0) // 0 = no presionado, 1 = presionado

const tap = Gesture.Tap()
  .onBegin(() => {
    pressed.set(withTiming(1))
  })
  .onFinalize(() => {
    pressed.set(withTiming(0))
  })

const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: interpolate(pressed.get(), [0, 1], [1, 0.95]) }],
}))
```

**Por qué importa:**

Las variables de estado deben representar un "estado" real, no necesariamente un resultado final deseado.

1. **Fuente única de verdad**: el estado (`pressed`) describe lo que está pasando; lo visual se deriva
2. **Más fácil de extender**: agregar opacidad, rotación u otros efectos solo requiere más
   interpolaciones a partir del mismo estado
3. **Depuración**: ver `pressed = 1` es más claro que `scale = 0.95`
4. **Lógica reutilizable**: el mismo valor `pressed` puede controlar varias propiedades visuales

**El mismo principio para el estado de React:**

```tsx
// Incorrecto: guardar valores derivados
const [isExpanded, setIsExpanded] = useState(false)
const [height, setHeight] = useState(0)

useEffect(() => {
  setHeight(isExpanded ? 200 : 0)
}, [isExpanded])

// Correcto: derivar a partir del estado
const [isExpanded, setIsExpanded] = useState(false)
const height = isExpanded ? 200 : 0
```

El estado es la verdad mínima. Todo lo demás se deriva.

---

## 8. React Compiler

**Impacto: MEDIO**

Patrones de compatibilidad de React Compiler con React Native y Reanimated.

### 8.1 Desestructurar funciones temprano en el render

**Impacto: ALTO (referencias estables, menos re-renders)**

Esta regla solo aplica si usás React Compiler.

Desestructurar las funciones de los hooks al inicio del scope de render. Nunca acceder con punto
a los objetos para llamar funciones. Las funciones desestructuradas son referencias estables; acceder
con punto crea referencias nuevas y rompe la memoización.

**Incorrecto (acceso con punto al objeto):**

```tsx
import { useRouter } from 'expo-router'

function SaveButton(props) {
  const router = useRouter()

  // malo: react-compiler va a usar como clave de caché "props" y "router", que son objetos que cambian en cada render
  const handlePress = () => {
    props.onSave()
    router.push('/success') // referencia inestable
  }

  return <Button onPress={handlePress}>Guardar</Button>
}
```

**Correcto (desestructurar temprano):**

```tsx
import { useRouter } from 'expo-router'

function SaveButton({ onSave }) {
  const { push } = useRouter()

  // bien: react-compiler va a usar como clave push y onSave
  const handlePress = () => {
    onSave()
    push('/success') // referencia estable
  }

  return <Button onPress={handlePress}>Guardar</Button>
}
```

### 8.2 Usar .get() y .set() en los shared values con React Compiler

**Impacto: BAJO (necesario para la compatibilidad con React Compiler)**

Con React Compiler habilitado, usar `.get()` y `.set()` en lugar de leer o escribir
`.value` directamente en los shared values de Reanimated. El compilador no puede rastrear el acceso
a propiedades: los métodos explícitos garantizan el comportamiento correcto.

**Incorrecto (se rompe con React Compiler):**

```tsx
import { useSharedValue } from 'react-native-reanimated'

function Counter() {
  const count = useSharedValue(0)

  const increment = () => {
    count.value = count.value + 1 // saca el código del react compiler
  }

  return <Button onPress={increment} title={`Contador: ${count.value}`} />
}
```

**Correcto (compatible con React Compiler):**

```tsx
import { useSharedValue } from 'react-native-reanimated'

function Counter() {
  const count = useSharedValue(0)

  const increment = () => {
    count.set(count.get() + 1)
  }

  return <Button onPress={increment} title={`Contador: ${count.get()}`} />
}
```

Ver la
[documentación de Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/core/useSharedValue/#react-compiler-support)
para más detalles.

---

## 9. Interfaz de usuario

**Impacto: MEDIO**

Patrones nativos de UI para imágenes, menús, modales, estilos y interfaces coherentes con cada plataforma.

### 9.1 Medir las dimensiones de las vistas

**Impacto: MEDIO (medición sincrónica, evita re-renders innecesarios)**

Usar tanto `useLayoutEffect` (sincrónico) como `onLayout` (para las actualizaciones). La medición
sincrónica da el tamaño inicial de inmediato; `onLayout` lo mantiene actualizado cuando la vista
cambia. Para estados no primitivos, usar un updater de dispatch para comparar valores y evitar
re-renders innecesarios.

**Solo altura:**

```tsx
import { useLayoutEffect, useRef, useState } from 'react'
import { View, LayoutChangeEvent } from 'react-native'

function MeasuredBox({ children }: { children: React.ReactNode }) {
  const ref = useRef<View>(null)
  const [height, setHeight] = useState<number | undefined>(undefined)

  useLayoutEffect(() => {
    // Medición sincrónica al montar (RN 0.82+)
    const rect = ref.current?.getBoundingClientRect()
    if (rect) setHeight(rect.height)
    // Antes de 0.82: ref.current?.measure((x, y, w, h) => setHeight(h))
  }, [])

  const onLayout = (e: LayoutChangeEvent) => {
    setHeight(e.nativeEvent.layout.height)
  }

  return (
    <View ref={ref} onLayout={onLayout}>
      {children}
    </View>
  )
}
```

**Ambas dimensiones:**

```tsx
import { useLayoutEffect, useRef, useState } from 'react'
import { View, LayoutChangeEvent } from 'react-native'

type Size = { width: number; height: number }

function MeasuredBox({ children }: { children: React.ReactNode }) {
  const ref = useRef<View>(null)
  const [size, setSize] = useState<Size | undefined>(undefined)

  useLayoutEffect(() => {
    const rect = ref.current?.getBoundingClientRect()
    if (rect) setSize({ width: rect.width, height: rect.height })
  }, [])

  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    setSize((prev) => {
      // para estados no primitivos, comparar valores antes de disparar un re-render
      if (prev?.width === width && prev?.height === height) return prev
      return { width, height }
    })
  }

  return (
    <View ref={ref} onLayout={onLayout}>
      {children}
    </View>
  )
}
```

Usar setState funcional para comparar: no leer el estado directamente en el callback.

### 9.2 Patrones modernos de estilos en React Native

**Impacto: MEDIO (diseño consistente, bordes más suaves, layouts más limpios)**

Seguir estos patrones de estilo para un código de React Native más limpio y consistente.

**Usar siempre `borderCurve: 'continuous'` con `borderRadius`:**

```tsx
// Incorrecto
{ borderRadius: 12 }

// Correcto: esquinas más suaves, estilo iOS
{ borderRadius: 12, borderCurve: 'continuous' }
```

**Usar `gap` en lugar de margin para el espacio entre elementos:**

```tsx
// Incorrecto: margin en los hijos
<View>
  <Text style={{ marginBottom: 8 }}>Título</Text>
  <Text style={{ marginBottom: 8 }}>Subtítulo</Text>
</View>

// Correcto: gap en el padre
<View style={{ gap: 8 }}>
  <Text>Título</Text>
  <Text>Subtítulo</Text>
</View>
```

**Usar `padding` para el espacio interno, `gap` para el espacio entre elementos:**

```tsx
<View style={{ padding: 16, gap: 12 }}>
  <Text>Primero</Text>
  <Text>Segundo</Text>
</View>
```

**Usar `experimental_backgroundImage` para los gradientes lineales:**

```tsx
// Incorrecto: biblioteca de terceros para gradientes
<LinearGradient colors={['#000', '#fff']} />

// Correcto: sintaxis nativa de gradiente CSS
<View
  style={{
    experimental_backgroundImage: 'linear-gradient(to bottom, #000, #fff)',
  }}
/>
```

**Usar la sintaxis de string de `boxShadow` para las sombras:**

```tsx
// Incorrecto: objetos de sombra legacy o elevation
{ shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1 }
{ elevation: 4 }

// Correcto: sintaxis CSS de box-shadow
{ boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)' }
```

**Evitar varios tamaños de fuente: usar peso y color para el énfasis:**

```tsx
// Incorrecto: tamaños de fuente distintos para la jerarquía
<Text style={{ fontSize: 18 }}>Título</Text>
<Text style={{ fontSize: 14 }}>Subtítulo</Text>
<Text style={{ fontSize: 12 }}>Pie</Text>

// Correcto: tamaño consistente, variar peso y color
<Text style={{ fontWeight: '600' }}>Título</Text>
<Text style={{ color: '#666' }}>Subtítulo</Text>
<Text style={{ color: '#999' }}>Pie</Text>
```

Limitar los tamaños de fuente crea consistencia visual. Usar `fontWeight` (bold/semibold)
y colores en escala de grises para la jerarquía.

### 9.3 Usar contentInset para el espaciado dinámico del ScrollView

**Impacto: BAJO (actualizaciones más fluidas, sin recálculo de layout)**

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

### 9.4 Usar contentInsetAdjustmentBehavior para las áreas seguras

**Impacto: MEDIO (manejo nativo de áreas seguras, sin saltos de layout)**

Usar `contentInsetAdjustmentBehavior="automatic"` en el ScrollView raíz en lugar de envolver el
contenido en SafeAreaView o agregar padding manual. Así iOS maneja los insets de área segura de forma
nativa, con un comportamiento de scroll correcto.

**Incorrecto (wrapper SafeAreaView):**

```tsx
import { SafeAreaView, ScrollView, View, Text } from 'react-native'

function MyScreen() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView>
        <View>
          <Text>Contenido</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
```

**Incorrecto (padding manual para el área segura):**

```tsx
import { ScrollView, View, Text } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

function MyScreen() {
  const insets = useSafeAreaInsets()

  return (
    <ScrollView contentContainerStyle={{ paddingTop: insets.top }}>
      <View>
        <Text>Contenido</Text>
      </View>
    </ScrollView>
  )
}
```

**Correcto (ajuste nativo del inset de contenido):**

```tsx
import { ScrollView, View, Text } from 'react-native'

function MyScreen() {
  return (
    <ScrollView contentInsetAdjustmentBehavior='automatic'>
      <View>
        <Text>Contenido</Text>
      </View>
    </ScrollView>
  )
}
```

El enfoque nativo maneja las áreas seguras dinámicas (teclado, barras de herramientas) y permite que el
contenido se desplace por detrás de la barra de estado de forma natural.

### 9.5 Usar expo-image para imágenes optimizadas

**Impacto: ALTO (eficiencia de memoria, caché, placeholders blurhash, carga progresiva)**

Usar `expo-image` en lugar del `Image` de React Native. Ofrece caché eficiente en memoria,
placeholders blurhash, carga progresiva y mejor rendimiento en las listas.

**Incorrecto (Image de React Native):**

```tsx
import { Image } from 'react-native'

function Avatar({ url }: { url: string }) {
  return <Image source={{ uri: url }} style={styles.avatar} />
}
```

**Correcto (expo-image):**

```tsx
import { Image } from 'expo-image'

function Avatar({ url }: { url: string }) {
  return <Image source={{ uri: url }} style={styles.avatar} />
}
```

**Con placeholder blurhash:**

```tsx
<Image
  source={{ uri: url }}
  placeholder={{ blurhash: 'LGF5]+Yk^6#M@-5c,1J5@[or[Q6.' }}
  contentFit="cover"
  transition={200}
  style={styles.image}
/>
```

**Con prioridad y caché:**

```tsx
<Image
  source={{ uri: url }}
  priority="high"
  cachePolicy="memory-disk"
  style={styles.hero}
/>
```

**Props clave:**

- `placeholder` — Blurhash o miniatura mientras carga
- `contentFit` — `cover`, `contain`, `fill`, `scale-down`
- `transition` — Duración del fundido de entrada (ms)
- `priority` — `low`, `normal`, `high`
- `cachePolicy` — `memory`, `disk`, `memory-disk`, `none`
- `recyclingKey` — Clave única para el reciclado en listas

Para multiplataforma (web + nativo), usar `SolitoImage` de `solito/image`, que usa `expo-image` por debajo.

Referencia: [expo-image](https://docs.expo.dev/versions/latest/sdk/image/)

### 9.6 Usar Galeria para galerías de imágenes y lightbox

**Impacto: MEDIO (transiciones nativas de elementos compartidos, zoom por pellizco, cierre deslizando)**

Para galerías de imágenes con lightbox (tocar para ver en pantalla completa), usar `@nandorojo/galeria`.
Ofrece transiciones nativas de elementos compartidos con zoom por pellizco, zoom con doble toque y
cierre deslizando. Funciona con cualquier componente de imagen, incluido `expo-image`.

**Incorrecto (implementación de modal personalizada):**

```tsx
function ImageGallery({ urls }: { urls: string[] }) {
  const [selected, setSelected] = useState<string | null>(null)

  return (
    <>
      {urls.map((url) => (
        <Pressable key={url} onPress={() => setSelected(url)}>
          <Image source={{ uri: url }} style={styles.thumbnail} />
        </Pressable>
      ))}
      <Modal visible={!!selected} onRequestClose={() => setSelected(null)}>
        <Image source={{ uri: selected! }} style={styles.fullscreen} />
      </Modal>
    </>
  )
}
```

**Correcto (Galeria con expo-image):**

```tsx
import { Galeria } from '@nandorojo/galeria'
import { Image } from 'expo-image'

function ImageGallery({ urls }: { urls: string[] }) {
  return (
    <Galeria urls={urls}>
      {urls.map((url, index) => (
        <Galeria.Image index={index} key={url}>
          <Image source={{ uri: url }} style={styles.thumbnail} />
        </Galeria.Image>
      ))}
    </Galeria>
  )
}
```

**Imagen única:**

```tsx
import { Galeria } from '@nandorojo/galeria'
import { Image } from 'expo-image'

function Avatar({ url }: { url: string }) {
  return (
    <Galeria urls={[url]}>
      <Galeria.Image>
        <Image source={{ uri: url }} style={styles.avatar} />
      </Galeria.Image>
    </Galeria>
  )
}
```

**Con miniaturas de baja resolución y pantalla completa en alta resolución:**

```tsx
<Galeria urls={highResUrls}>
  {lowResUrls.map((url, index) => (
    <Galeria.Image index={index} key={url}>
      <Image source={{ uri: url }} style={styles.thumbnail} />
    </Galeria.Image>
  ))}
</Galeria>
```

**Con FlashList:**

```tsx
<Galeria urls={urls}>
  <FlashList
    data={urls}
    renderItem={({ item, index }) => (
      <Galeria.Image index={index}>
        <Image source={{ uri: item }} style={styles.thumbnail} />
      </Galeria.Image>
    )}
    numColumns={3}
    estimatedItemSize={100}
  />
</Galeria>
```

Funciona con `expo-image`, `SolitoImage`, la Image de `react-native` o cualquier componente de imagen.

Referencia: [Galeria](https://github.com/nandorojo/galeria)

### 9.7 Usar menús nativos para desplegables y menús contextuales

**Impacto: ALTO (accesibilidad nativa, UX consistente con la plataforma)**

Usar los menús nativos de la plataforma en lugar de implementaciones personalizadas en JS. Los menús
nativos traen accesibilidad integrada, una UX consistente con la plataforma y mejor rendimiento.
Usar [zeego](https://zeego.dev) para menús nativos multiplataforma.

**Incorrecto (menú personalizado en JS):**

```tsx
import { useState } from 'react'
import { View, Pressable, Text } from 'react-native'

function MyMenu() {
  const [open, setOpen] = useState(false)

  return (
    <View>
      <Pressable onPress={() => setOpen(!open)}>
        <Text>Abrir menú</Text>
      </Pressable>
      {open && (
        <View style={{ position: 'absolute', top: 40 }}>
          <Pressable onPress={() => console.log('editar')}>
            <Text>Editar</Text>
          </Pressable>
          <Pressable onPress={() => console.log('eliminar')}>
            <Text>Eliminar</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}
```

**Correcto (menú nativo con zeego):**

```tsx
import * as DropdownMenu from 'zeego/dropdown-menu'

function MyMenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Pressable>
          <Text>Abrir menú</Text>
        </Pressable>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Item key='edit' onSelect={() => console.log('editar')}>
          <DropdownMenu.ItemTitle>Editar</DropdownMenu.ItemTitle>
        </DropdownMenu.Item>

        <DropdownMenu.Item
          key='delete'
          destructive
          onSelect={() => console.log('eliminar')}
        >
          <DropdownMenu.ItemTitle>Eliminar</DropdownMenu.ItemTitle>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  )
}
```

**Menú contextual (mantener presionado):**

```tsx
import * as ContextMenu from 'zeego/context-menu'

function MyContextMenu() {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger>
        <View style={{ padding: 20 }}>
          <Text>Mantené presionado</Text>
        </View>
      </ContextMenu.Trigger>

      <ContextMenu.Content>
        <ContextMenu.Item key='copy' onSelect={() => console.log('copiar')}>
          <ContextMenu.ItemTitle>Copiar</ContextMenu.ItemTitle>
        </ContextMenu.Item>

        <ContextMenu.Item key='paste' onSelect={() => console.log('pegar')}>
          <ContextMenu.ItemTitle>Pegar</ContextMenu.ItemTitle>
        </ContextMenu.Item>
      </ContextMenu.Content>
    </ContextMenu.Root>
  )
}
```

**Ítems con casilla:**

```tsx
import * as DropdownMenu from 'zeego/dropdown-menu'

function SettingsMenu() {
  const [notifications, setNotifications] = useState(true)

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Pressable>
          <Text>Ajustes</Text>
        </Pressable>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.CheckboxItem
          key='notifications'
          value={notifications}
          onValueChange={() => setNotifications((prev) => !prev)}
        >
          <DropdownMenu.ItemIndicator />
          <DropdownMenu.ItemTitle>Notificaciones</DropdownMenu.ItemTitle>
        </DropdownMenu.CheckboxItem>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  )
}
```

**Submenús:**

```tsx
import * as DropdownMenu from 'zeego/dropdown-menu'

function MenuWithSubmenu() {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Pressable>
          <Text>Opciones</Text>
        </Pressable>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Item key='home' onSelect={() => console.log('inicio')}>
          <DropdownMenu.ItemTitle>Inicio</DropdownMenu.ItemTitle>
        </DropdownMenu.Item>

        <DropdownMenu.Sub>
          <DropdownMenu.SubTrigger key='more'>
            <DropdownMenu.ItemTitle>Más opciones</DropdownMenu.ItemTitle>
          </DropdownMenu.SubTrigger>

          <DropdownMenu.SubContent>
            <DropdownMenu.Item key='settings'>
              <DropdownMenu.ItemTitle>Ajustes</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>

            <DropdownMenu.Item key='help'>
              <DropdownMenu.ItemTitle>Ayuda</DropdownMenu.ItemTitle>
            </DropdownMenu.Item>
          </DropdownMenu.SubContent>
        </DropdownMenu.Sub>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  )
}
```

Referencia: [Documentación de Zeego](https://zeego.dev/components/dropdown-menu)

### 9.8 Usar modales nativos en lugar de bottom sheets basados en JS

**Impacto: ALTO (rendimiento nativo, gestos, accesibilidad)**

Usar el `<Modal>` nativo con `presentationStyle="formSheet"` o la form sheet nativa de
React Navigation v7 en lugar de bibliotecas de bottom sheet basadas en JS. Los modales nativos traen
gestos, accesibilidad y mejor rendimiento integrados. Confiar en la UI nativa para los primitivos de bajo nivel.

**Incorrecto (bottom sheet basado en JS):**

```tsx
import BottomSheet from 'custom-js-bottom-sheet'

function MyScreen() {
  const sheetRef = useRef<BottomSheet>(null)

  return (
    <View style={{ flex: 1 }}>
      <Button onPress={() => sheetRef.current?.expand()} title='Abrir' />
      <BottomSheet ref={sheetRef} snapPoints={['50%', '90%']}>
        <View>
          <Text>Contenido de la hoja</Text>
        </View>
      </BottomSheet>
    </View>
  )
}
```

**Correcto (Modal nativo con formSheet):**

```tsx
import { Modal, View, Text, Button } from 'react-native'

function MyScreen() {
  const [visible, setVisible] = useState(false)

  return (
    <View style={{ flex: 1 }}>
      <Button onPress={() => setVisible(true)} title='Abrir' />
      <Modal
        visible={visible}
        presentationStyle='formSheet'
        animationType='slide'
        onRequestClose={() => setVisible(false)}
      >
        <View>
          <Text>Contenido de la hoja</Text>
        </View>
      </Modal>
    </View>
  )
}
```

**Correcto (form sheet nativa de React Navigation v7):**

```tsx
// En tu navegador
<Stack.Screen
  name='Details'
  component={DetailsScreen}
  options={{
    presentation: 'formSheet',
    sheetAllowedDetents: 'fitToContents',
  }}
/>
```

Los modales nativos incluyen de serie el deslizar para cerrar, el manejo correcto del teclado y la
accesibilidad.

### 9.9 Usar Pressable en lugar de componentes Touchable

**Impacto: BAJO (API moderna, más flexible)**

Nunca usar `TouchableOpacity` ni `TouchableHighlight`. Usar `Pressable` de
`react-native` o de `react-native-gesture-handler`.

**Incorrecto (componentes Touchable legacy):**

```tsx
import { TouchableOpacity } from 'react-native'

function MyButton({ onPress }: { onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
      <Text>Presioná</Text>
    </TouchableOpacity>
  )
}
```

**Correcto (Pressable):**

```tsx
import { Pressable } from 'react-native'

function MyButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Text>Presioná</Text>
    </Pressable>
  )
}
```

**Correcto (Pressable de gesture handler para listas):**

```tsx
import { Pressable } from 'react-native-gesture-handler'

function ListItem({ onPress }: { onPress: () => void }) {
  return (
    <Pressable onPress={onPress}>
      <Text>Ítem</Text>
    </Pressable>
  )
}
```

Dentro de listas desplazables, usar el Pressable de `react-native-gesture-handler` para una mejor
coordinación de gestos, siempre que también uses el ScrollView de `react-native-gesture-handler`.

**Para estados de pulsación animados (cambios de escala u opacidad):** usar `GestureDetector`
con shared values de Reanimated en lugar de la función de estilo de Pressable. Ver la regla
`animation-gesture-detector-press`.

---

## 10. Design system

**Impacto: MEDIO**

Patrones de arquitectura para construir librerías de componentes mantenibles.

### 10.1 Usar componentes compuestos en lugar de children polimórficos

**Impacto: MEDIO (composición flexible, API más clara)**

No crear componentes que acepten un string si no son un nodo de texto. Si un componente
puede recibir un string como child, debe ser un componente dedicado `*Text`. Para componentes
como los botones, que pueden tener a la vez una View (o Pressable) y texto, usar componentes
compuestos, como `Button`, `ButtonText` y `ButtonIcon`.

**Incorrecto (children polimórficos):**

```tsx
import { Pressable, Text } from 'react-native'

type ButtonProps = {
  children: string | React.ReactNode
  icon?: React.ReactNode
}

function Button({ children, icon }: ButtonProps) {
  return (
    <Pressable>
      {icon}
      {typeof children === 'string' ? <Text>{children}</Text> : children}
    </Pressable>
  )
}

// El uso es ambiguo
<Button icon={<Icon />}>Guardar</Button>
<Button><CustomText>Guardar</CustomText></Button>
```

**Correcto (componentes compuestos):**

```tsx
import { Pressable, Text } from 'react-native'

function Button({ children }: { children: React.ReactNode }) {
  return <Pressable>{children}</Pressable>
}

function ButtonText({ children }: { children: React.ReactNode }) {
  return <Text>{children}</Text>
}

function ButtonIcon({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

// El uso es explícito y componible
<Button>
  <ButtonIcon><SaveIcon /></ButtonIcon>
  <ButtonText>Guardar</ButtonText>
</Button>

<Button>
  <ButtonText>Cancelar</ButtonText>
</Button>
```

---

## 11. Monorepo

**Impacto: BAJO**

Gestión de dependencias y configuración de módulos nativos en monorepos.

### 11.1 Instalar las dependencias nativas en el directorio de la app

**Impacto: CRÍTICO (necesario para que funcione el autolinking)**

En un monorepo, los paquetes con código nativo deben instalarse directamente en el directorio de la
app nativa. El autolinking solo escanea el `node_modules` de la app: no encuentra dependencias
nativas instaladas en otros paquetes.

**Incorrecto (dependencia nativa solo en el paquete compartido):**

```
packages/
  ui/
    package.json  # tiene react-native-reanimated
  app/
    package.json  # le falta react-native-reanimated
```

El autolinking falla: el código nativo no queda enlazado.

**Correcto (dependencia nativa en el directorio de la app):**

```
packages/
  ui/
    package.json  # tiene react-native-reanimated
  app/
    package.json  # también tiene react-native-reanimated
```

```json
// packages/app/package.json
{
  "dependencies": {
    "react-native-reanimated": "3.16.1"
  }
}
```

Aunque el paquete compartido use la dependencia nativa, la app también debe listarla para que
el autolinking detecte y enlace el código nativo.

### 11.2 Usar una sola versión de cada dependencia en el monorepo

**Impacto: MEDIO (evita bundles duplicados y conflictos de versiones)**

Usar una única versión de cada dependencia en todos los paquetes del monorepo.
Preferir versiones exactas en lugar de rangos. Tener varias versiones provoca código duplicado en
los bundles, conflictos en tiempo de ejecución y comportamientos inconsistentes entre paquetes.

Usar una herramienta como syncpack para asegurar esto. Como último recurso, usar yarn resolutions
o npm overrides.

**Incorrecto (rangos de versiones, varias versiones):**

```json
// packages/app/package.json
{
  "dependencies": {
    "react-native-reanimated": "^3.0.0"
  }
}

// packages/ui/package.json
{
  "dependencies": {
    "react-native-reanimated": "^3.5.0"
  }
}
```

**Correcto (versiones exactas, una sola fuente de verdad):**

```json
// package.json (raíz)
{
  "pnpm": {
    "overrides": {
      "react-native-reanimated": "3.16.1"
    }
  }
}

// packages/app/package.json
{
  "dependencies": {
    "react-native-reanimated": "3.16.1"
  }
}

// packages/ui/package.json
{
  "dependencies": {
    "react-native-reanimated": "3.16.1"
  }
}
```

Usar la función de overrides/resolutions de tu gestor de paquetes para forzar las versiones desde
la raíz. Al agregar dependencias, especificar versiones exactas sin `^` ni `~`.

---

## 12. Dependencias de terceros

**Impacto: BAJO**

Envolver y reexportar dependencias de terceros para facilitar el mantenimiento.

### 12.1 Importar desde la carpeta del design system

**Impacto: BAJO (permite cambios globales y refactors fáciles)**

Reexportar las dependencias desde una carpeta del design system. El código de la app importa desde
ahí, no directamente desde los paquetes. Esto permite hacer cambios globales y refactors fáciles.

**Incorrecto (importa directamente desde el paquete):**

```tsx
import { View, Text } from 'react-native'
import { Button } from '@ui/button'

function Profile() {
  return (
    <View>
      <Text>Hola</Text>
      <Button>Guardar</Button>
    </View>
  )
}
```

**Correcto (importa desde el design system):**

```tsx
// components/view.tsx
import { View as RNView } from 'react-native'

// ideal: elegir solo las props que realmente vas a usar para controlar la implementación
export function View(
  props: Pick<React.ComponentProps<typeof RNView>, 'style' | 'children'>
) {
  return <RNView {...props} />
}
```

```tsx
// components/text.tsx
export { Text } from 'react-native'
```

```tsx
// components/button.tsx
export { Button } from '@ui/button'
```

```tsx
import { View } from '@/components/view'
import { Text } from '@/components/text'
import { Button } from '@/components/button'

function Profile() {
  return (
    <View>
      <Text>Hola</Text>
      <Button>Guardar</Button>
    </View>
  )
}
```

Empezar simplemente reexportando. Personalizar después sin cambiar el código de la app.

---

## 13. JavaScript

**Impacto: BAJO**

Microoptimizaciones como subir (hoist) la creación de objetos costosos.

### 13.1 Subir (hoist) la creación de formateadores Intl

**Impacto: BAJO (evita recrear objetos costosos)**

No crear `Intl.DateTimeFormat`, `Intl.NumberFormat` ni
`Intl.RelativeTimeFormat` dentro del render ni de bucles. Instanciarlos es costoso.
Subirlos al alcance del módulo cuando el locale y las opciones son estáticos.

**Incorrecto (un formateador nuevo en cada render):**

```tsx
function Price({ amount }: { amount: number }) {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  })
  return <Text>{formatter.format(amount)}</Text>
}
```

**Correcto (subido al alcance del módulo):**

```tsx
const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
})

function Price({ amount }: { amount: number }) {
  return <Text>{currencyFormatter.format(amount)}</Text>
}
```

**Para locales dinámicos, memoizar:**

```tsx
const dateFormatter = useMemo(
  () => new Intl.DateTimeFormat(locale, { dateStyle: 'medium' }),
  [locale]
)
```

**Formateadores comunes para subir:**

```tsx
// Formateadores a nivel de módulo
const dateFormatter = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' })
const timeFormatter = new Intl.DateTimeFormat('en-US', { timeStyle: 'short' })
const percentFormatter = new Intl.NumberFormat('en-US', { style: 'percent' })
const relativeFormatter = new Intl.RelativeTimeFormat('en-US', {
  numeric: 'auto',
})
```

Crear objetos `Intl` es bastante más costoso que un `RegExp` o un objeto simple:
cada instanciación procesa los datos del locale y construye tablas de búsqueda internas.

---

## 14. Fuentes

**Impacto: BAJO**

Carga nativa de fuentes para mejorar el rendimiento.

### 14.1 Usar el config plugin de Expo para cargar fuentes

**Impacto: BAJO (fuentes disponibles al iniciar, sin carga asíncrona)**

Usar el config plugin de `expo-font` para incrustar las fuentes al momento de compilar, en lugar de
`useFonts` o `Font.loadAsync`. Las fuentes incrustadas son más eficientes.

**Incorrecto (carga asíncrona de fuentes):**

```tsx
import { useFonts } from 'expo-font'
import { Text, View } from 'react-native'

function App() {
  const [fontsLoaded] = useFonts({
    'Geist-Bold': require('./assets/fonts/Geist-Bold.otf'),
  })

  if (!fontsLoaded) {
    return null
  }

  return (
    <View>
      <Text style={{ fontFamily: 'Geist-Bold' }}>Hola</Text>
    </View>
  )
}
```

**Correcto (config plugin, fuentes incrustadas al compilar):**

```json
// app.json
{
  "expo": {
    "plugins": [
      [
        "expo-font",
        {
          "fonts": ["./assets/fonts/Geist-Bold.otf"]
        }
      ]
    ]
  }
}
```

```tsx
import { Text, View } from 'react-native'

function App() {
  // No hace falta estado de carga: la fuente ya está disponible
  return (
    <View>
      <Text style={{ fontFamily: 'Geist-Bold' }}>Hola</Text>
    </View>
  )
}
```

Después de agregar fuentes al config plugin, ejecutar `npx expo prebuild` y recompilar la
app nativa.

Referencia:
[Documentación de Expo Font](https://docs.expo.dev/versions/latest/sdk/font/)

---

## Referencias

1. [https://react.dev](https://react.dev)
2. [https://reactnative.dev](https://reactnative.dev)
3. [https://docs.swmansion.com/react-native-reanimated](https://docs.swmansion.com/react-native-reanimated)
4. [https://docs.swmansion.com/react-native-gesture-handler](https://docs.swmansion.com/react-native-gesture-handler)
5. [https://docs.expo.dev](https://docs.expo.dev)
6. [https://legendapp.com/open-source/legend-list](https://legendapp.com/open-source/legend-list)
7. [https://github.com/nandorojo/galeria](https://github.com/nandorojo/galeria)
8. [https://zeego.dev](https://zeego.dev)
