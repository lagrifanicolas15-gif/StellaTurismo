---
title: Usar componentes compuestos en lugar de children polimórficos
impact: MEDIUM
impactDescription: composición flexible, API más clara
tags: design-system, components, composition
---

## Usar componentes compuestos en lugar de children polimórficos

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
