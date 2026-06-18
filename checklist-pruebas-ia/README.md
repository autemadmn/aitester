# ✅ Checklist Pruebas · Agente IA Troubleshooting

Aplicación web estática (HTML + CSS + JS vanilla) para registrar pruebas
realizadas a un agente de IA de troubleshooting y exportarlas a Excel.

## 🚀 Características

- Tabla editable con autoguardado en `localStorage`.
- Códigos auto-incrementales `ALE-OM1`, `ALE-OM2`...
- Copia automática del Nº de fallo de la fila anterior.
- Toggle visual OK / NOK.
- Estadísticas en vivo (total, % OK, % NOK) con barra de progreso.
- Exportación a `.xlsx` con SheetJS (CDN).
- Sin frameworks, sin build, sin backend.

## 📂 Estructura

```
.
├── index.html
├── styles.css
├── app.js
└── README.md
```

## 🛠️ Uso local

Abre `index.html` con doble clic. No requiere instalación.

## ☁️ Despliegue en GitHub Pages

1. Crea el repositorio en GitHub (público).
2. Sube los archivos (`index.html`, `styles.css`, `app.js`, `README.md`)
   a la rama `main` (raíz del repo).
3. Ve a **Settings → Pages**.
4. En **Source**, elige **Deploy from a branch**.
5. Selecciona rama `main` y carpeta `/ (root)`. Guarda.
6. Espera 1-2 minutos. Tu app estará en:
   `https://<tu-usuario>.github.io/<nombre-repo>/`

## 📦 Dependencias

- SheetJS (xlsx) cargado por CDN.
