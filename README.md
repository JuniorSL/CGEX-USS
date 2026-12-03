# CGEX Dashboard – Interfaz institucional rediseñada

## Identidad visual
- Colores institucionales: verde `#005037` y marfil `#FCF9EF`.
- Logotipo recibido: `assets/logo-institucional.svg`.
- Diseño responsive para escritorio y móvil.
- Navegación: Vista ejecutiva, Control de asesores, Detalle de ventas y Registrar operación.

## Módulos incluidos en la interfaz
1. **Vista ejecutiva:** meta del tramo, fechas, ventas, cumplimiento, pendiente, ranking y espacio para avance diario.
2. **Control de asesores:** búsqueda, segmentador por nivel y estado (Activo/Inactivo/Por validar), ficha individual y cumplimiento.
3. **Detalle de ventas:** tabla con número de venta, fecha, asesor, prospecto, móvil, email, ciudad, modalidad, programa y estado.
4. **Registrar operación:** formulario de captura de datos de prospectos.

## Datos cargados
La semilla inicial se extrajo de `META POR ASESOR`:
- 24 asesores.
- Suma de metas individuales: 492.
- Suma del avance de esa hoja: 105.
- Campaña: Tercer tramo, 23/11/2026 al 12/12/2026.

**Importante sobre estado:** el Excel no contiene una columna inequívoca de estado Activo/Inactivo en la tabla de metas. Por ello, los asesores aparecen como `Por validar`; el filtro contempla Activo e Inactivo para cuando se confirme y cargue ese dato. No se debe interpretar automáticamente tener meta como estar activo.

## Avance diario y arrastre de meta
La interfaz explica la regla: `Meta ajustada del día = meta base del día + saldo pendiente anterior`.
El gráfico diario está en estado vacío hasta que se conecten las ventas individuales con fecha y se defina la meta base diaria/calendario hábil. No se inventan datos diarios.

## Detalle de ventas
La hoja de metas contiene totales consolidados por asesor, no el detalle de cada prospecto. Por eso, la tabla de detalle inicia vacía. Debe poblarse mediante el formulario y backend seguro.

## Publicación
1. Sube el contenido de esta carpeta a un repositorio privado o público según las políticas de la institución.
2. Para publicar el frontend estático, configura GitHub Pages desde Settings → Pages → Deploy from a branch → main → /(root).
3. El frontend puede ser público, pero no debe contener prospectos ni credenciales.

## Seguridad pendiente
La interfaz de registro está deshabilitada intencionalmente. Antes de registrar prospectos reales se requiere:
- Autenticación verificable y control de roles en el servidor.
- Validación de asesor, campos y duplicados del lado servidor.
- Lectura pública limitada a datos agregados y métricas aprobadas.
- Lectura de prospectos solo para usuarios autorizados.
- Hoja de Google Sheets privada.
- Despliegue y pruebas de Apps Script con permisos mínimos.

La pantalla es una interfaz frontend inicial; no afirma que los formularios o el endpoint ya estén conectados.


## Ajustes de legibilidad
- Se retiraron las etiquetas de contexto y el aviso de versión inicial del encabezado.
- Se incrementó el tamaño de fuente y contraste de navegación, indicadores, formularios y tablas.
- Se mantuvo la identidad institucional verde y marfil.


## Ajustes visuales – iteración 3
- Vista ejecutiva: se retiraron rótulos solicitados y se incorporó un filtro por nivel en el ranking.
- Cumplimiento: rojo para 0–39.9%, naranja para 40–69.9% y verde desde 70%.
- Niveles: TOP (azul), MEDIUM (ámbar) y LOW (violeta).
- Control de asesores: indicadores de total, activos, inactivos y pendientes de validar.
- Se incrementaron tamaños tipográficos y contraste en las cuatro pestañas.
- Importante: el Excel no contiene el estado activo/inactivo de cada asesor. Por eso los 24 aparecen como “Por validar”; los indicadores Activos e Inactivos muestran 0 hasta que se confirme esa información. No es una clasificación inferida.


## Ajustes visuales – iteración 4
- Control de asesores: se retiró el encabezado duplicado y el contador superior; se mantiene la grilla del equipo y la ficha.
- La ficha aplica el color de nivel TOP/MEDIUM/LOW y usa una paleta diferenciada para Objetivo, Ventas y Faltan.
- Porcentaje, etiqueta de avance y barra usan la misma escala: rojo (menos de 40%), naranja (40% a menos de 70%) y verde (70% o más). La barra se limita visualmente al 100%.
- Detalle de ventas: se retiraron encabezados y avisos duplicados, la etiqueta de detalle de prospectos y el texto de estado vacío superior.
- Registrar operación: se retiraron el encabezado y aviso redundantes, el rótulo Nueva operación y el mensaje de conexión pendiente. La nota de campos obligatorios se muestra en rojo.
