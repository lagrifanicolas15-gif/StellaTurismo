---
title: Usar una sola versión de cada dependencia en el monorepo
impact: MEDIUM
impactDescription: evita bundles duplicados y conflictos de versiones
tags: monorepo, dependencies, installation
---

## Usar una sola versión de cada dependencia en el monorepo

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
