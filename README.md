# Registro de empleados

Aplicación web estática para consultar y registrar empleados. Sin dependencias ni build: HTML, CSS y JavaScript.

## Funciones
- Lista de empleados con búsqueda y filtro por departamento
- Formulario con validación (correo válido y sin duplicados)
- Eliminar empleados y exportar a CSV
- Modo claro/oscuro automático y diseño responsivo
- Datos guardados en `localStorage` del navegador

## Estructura
```
├── index.html
├── css/styles.css
├── js/app.js
└── .github/workflows/pages.yml
```

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub y sube estos archivos a la rama `main`.
2. Ve a **Settings → Pages** y en **Source** elige **GitHub Actions**.
3. Cada push a `main` publicará la app en `https://<usuario>.github.io/<repositorio>/`.

## Uso local
Abre `index.html` en el navegador.
