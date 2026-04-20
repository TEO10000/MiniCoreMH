# MiniCoreMH

Sistema ligero de gestión de ventas y seguimiento de comisiones para equipos de vendedores.

## Características

- Registro y gestión de vendedores (nombre, contacto, zona)
- Registro de ventas con cálculo automático de comisiones
- Reportes filtrables por rango de fechas y vendedor
- Métricas en tiempo real: ventas totales, comisiones y rendimiento por vendedor
- Interfaz en español

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18, Meteor 3.4 |
| Backend | Meteor (métodos + publicaciones), MongoDB |
| Bundler | Rspack 1.0 (basado en Rust) |
| Compilador | SWC |
| Tests | Mocha (`meteortesting:mocha`) |

## Requisitos

- [Meteor](https://www.meteor.com/install) v3.4+
- Node.js 18+

## Instalación

```bash
git clone <repo-url>
cd MiniCoreMH/CoreMH
npm install
```

## Comandos

```bash
# Iniciar servidor de desarrollo (puerto 3000)
npm start

# Ejecutar tests una vez
npm test

# Ejecutar tests en modo watch (app completa)
npm run test-app

# Visualizar el bundle de producción
npm run visualize
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

## Estructura del Proyecto

```
CoreMH/
├── client/
│   ├── main.html         # Plantilla HTML
│   └── main.jsx          # Punto de entrada React
├── imports/
│   ├── api/
│   │   ├── vendors/      # Colección, métodos y publicaciones de vendedores
│   │   └── sales/        # Colección, métodos y publicaciones de ventas
│   └── ui/
│       ├── App.jsx        # Navegación por pestañas
│       ├── vendors/       # Página de gestión de vendedores
│       ├── sales/         # Página de registro de ventas
│       └── reports/       # Página de reportes y analíticas
└── server/
    └── main.js            # Inicialización del servidor
```

## Colecciones MongoDB

**vendors**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| nombre | String | Nombre del vendedor |
| email | String | Correo electrónico |
| tel | String | Teléfono |
| zona | String | Zona de ventas |
| creadoEn | Date | Fecha de registro |

**sales**
| Campo | Tipo | Descripción |
|-------|------|-------------|
| vendorId | String | ID del vendedor |
| fecha | Date | Fecha de la venta |
| producto | String | Nombre del producto |
| monto | Number | Monto de la venta |
| comision | Number | Porcentaje de comisión |
| ganancia | Number | Comisión calculada |
| creadoEn | Date | Fecha de registro |

## Licencia

MIT
