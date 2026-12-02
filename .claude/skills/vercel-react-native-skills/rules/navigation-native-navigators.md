---
title: Usar navegadores nativos para la navegación
impact: HIGH
impactDescription: rendimiento nativo, UI acorde a cada plataforma
tags: navigation, react-navigation, expo-router, native-stack, tabs
---

## Usar navegadores nativos para la navegación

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
