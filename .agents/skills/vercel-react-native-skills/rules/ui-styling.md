---
title: Patrones modernos de estilos en React Native
impact: MEDIUM
impactDescription: diseño consistente, bordes más suaves, layouts más limpios
tags: styling, css, layout, shadows, gradients
---

## Patrones modernos de estilos en React Native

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
