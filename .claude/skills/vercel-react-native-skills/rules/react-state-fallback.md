---
title: Usar estado de respaldo en lugar de initialState
impact: MEDIUM
impactDescription: respaldos reactivos sin sincronización
tags: state, hooks, derived-state, props, initialState
---

## Usar estado de respaldo en lugar de initialState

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
