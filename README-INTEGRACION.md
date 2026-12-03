# CGEX Dashboard v7 – Conexión con Google Sheets

Esta versión conserva la interfaz v7 y reemplaza la carga fija por una lectura de solo consulta desde la plantilla Google Sheets Fase 1.

## Archivos modificados
- `apps-script/Code.gs`: lee las pestañas existentes `META POR ASESOR` y `AVANCE DIARIO`. No crea ni modifica pestañas.
- `js/config.js`: aquí se pega la URL del despliegue de Apps Script.
- `js/app.js`: consulta Apps Script y actualiza los indicadores, ranking, fichas de asesores y gráfico diario.
- `index.html`: carga el archivo de configuración.

## Configuración
1. Abre el Google Sheets convertido `CGEX - Control Comercial - Fase 1`.
2. Entra a **Extensiones > Apps Script**.
3. Reemplaza el contenido de `Code.gs` por el contenido de `apps-script/Code.gs` de este proyecto. Guarda.
4. En Apps Script, selecciona **Implementar > Nueva implementación > Aplicación web**.
5. Ejecutar como: **tu cuenta**.
6. Quién tiene acceso: **Cualquier usuario** (necesario para que un dashboard estático público pueda consultar el endpoint sin iniciar sesión). Autoriza el proyecto y despliega.
7. Copia la URL de la aplicación web terminada en `/exec`.
8. Abre `js/config.js` y reemplaza `PEGAR_URL_WEB_APP_AQUI` por la URL copiada.
9. Guarda y vuelve a publicar el frontend (por ejemplo, en GitHub Pages).

## Qué datos devuelve
- Campaña y fechas tomadas de `META POR ASESOR`.
- Los 24 asesores, nivel, meta, avance inicial, nuevas ventas y avance total.
- Ventas por fecha tomadas de `AVANCE DIARIO`.
- No devuelve datos de prospectos porque la plantilla Fase 1 no contiene esos registros.

## Consideración de acceso
El endpoint desplegado para cualquier usuario es de solo lectura, pero sus datos pueden ser consultados por quien tenga la URL. La v7 muestra nombres y avances individuales, por lo que estos datos también quedarán visibles a quienes puedan acceder al dashboard y al endpoint. No uses esta configuración si esos datos no están autorizados para difusión. La separación de vistas pública e interna y la autenticación son trabajos posteriores, no forman parte de esta conexión básica.

## Comportamiento de respaldo
Si la URL no está configurada o el endpoint falla, el dashboard conserva la semilla local para que la interfaz siga abriendo. Al pulsar **Actualizar**, vuelve a consultar Google Sheets.

## Importante
No ejecutes `setupCgex()` de versiones anteriores: esta integración no necesita crear pestañas.
