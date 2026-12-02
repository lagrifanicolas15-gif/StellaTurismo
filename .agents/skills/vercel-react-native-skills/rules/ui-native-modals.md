---
title: Usar modales nativos en lugar de bottom sheets basados en JS
impact: HIGH
impactDescription: rendimiento nativo, gestos, accesibilidad
tags: modals, bottom-sheet, native, react-navigation
---

## Usar modales nativos en lugar de bottom sheets basados en JS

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
