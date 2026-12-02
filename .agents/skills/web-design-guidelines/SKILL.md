---
name: web-design-guidelines
description: Revisa código de interfaces para verificar el cumplimiento de las Guías de Diseño de Interfaces Web. Usar cuando se pida "revisá mi UI", "revisá la accesibilidad", "auditá el diseño", "revisá la UX" o "revisá mi sitio según las buenas prácticas".
metadata:
  author: vercel
  version: "1.0.0"
  argument-hint: <archivo-o-patrón>
---

# Guías de Diseño de Interfaces Web

Revisa archivos para verificar el cumplimiento de las Guías de Diseño de Interfaces Web.

## Cómo funciona

1. Descargar las guías más recientes desde la URL de origen indicada abajo
2. Leer los archivos especificados (o pedirle al usuario los archivos o el patrón)
3. Verificar todas las reglas de las guías descargadas
4. Mostrar los hallazgos en el formato breve `archivo:línea`

## Origen de las guías

Descargar guías nuevas antes de cada revisión:

```
https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md
```

Usar WebFetch para obtener las reglas más recientes. El contenido descargado incluye todas las reglas y las instrucciones de formato de salida.

## Uso

Cuando el usuario indique un archivo o patrón:
1. Descargar las guías desde la URL de origen de arriba
2. Leer los archivos indicados
3. Aplicar todas las reglas de las guías descargadas
4. Mostrar los hallazgos con el formato que indiquen las guías

Si no se especifican archivos, preguntarle al usuario qué archivos revisar.
