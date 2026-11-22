# Portafolio de Andersson Espinoza

Portafolio estático en español (`index.html`) e inglés (`en.html`), basado en el diseño y los efectos de `portafolio-andersson-v6.html`.

HTML, CSS y JavaScript nativos, sin compilación ni dependencias de ejecución. Las fuentes se cargan desde Google Fonts.

## Desarrollo local

```sh
python3 -m http.server 8765
```

Abre http://localhost:8765. El estilo compartido está en `css/portfolio-v6.css`; los datos, animaciones e interacciones están en `js/portfolio-v6.js` y `js/portfolio-v6-en.js`.

## Comportamiento

- Navegación lateral en escritorio e inferior en celular y tablet.
- Arranque tipo terminal, credencial animada, ticker y eventos etiquetados como simulación.
- Servicios con interruptores y proyectos desplegables accesibles por teclado.
- Soporte para movimiento reducido y áreas seguras del dispositivo.
- Formulario conectado al endpoint Formspree existente, con validación y estados de envío, éxito y error. La entrega depende del servicio Formspree.

## Verificación

Revisado en navegador con anchos de 320, 390, 768, 1024 y 1440 píxeles. Se comprobaron desbordamiento horizontal, interruptores, acordeón, versión inglesa y movimiento reducido. Los estados del formulario se verificaron interceptando la solicitud con respuestas simuladas de éxito y error.

## Publicación

Repositorio, después de cambiar el nombre: https://github.com/AnderssonEspinoza/AnderssonEspinoza.github.io

Sitio gratuito, después de configurar GitHub Pages: https://anderssonespinoza.github.io/

## Migración desde el dominio vencido

El dominio de Namecheap `anderssonespinoza.me` dejó de ser necesario para publicar el portafolio. Se eliminó el archivo `CNAME` y las URL canónicas y sociales ahora apuntan a `https://anderssonespinoza.github.io/`.

Pasos pendientes de administración (se realizan en la interfaz de GitHub):

1. En Settings > Pages, eliminar `anderssonespinoza.me` en **Custom domain**, si sigue configurado.
2. En Settings > General, cambiar el nombre de este repositorio a `AnderssonEspinoza.github.io` (respetando el usuario real de GitHub).
3. En Settings > Pages, verificar que publique desde `main` / `(root)` y que la dirección final sea `https://anderssonespinoza.github.io/`.
4. Probar idiomas, enlaces, imágenes, CV y formulario tras la publicación.

No es necesario contratar otro alojamiento ni pagar por un dominio propio.

## Demos interactivas sin login

La sección de proyectos enlaza versiones estáticas con las interfaces originales de GitHub. Las aplicaciones públicas mantienen sus enlaces de producción. Las vistas previas del CRM, Sherly, SmartPOS y CodeWard son capturas de estas demos.

| Ruta | Funciones locales |
| --- | --- |
| `demos/crm/` | Crear, editar y eliminar clientes; asignar y liberar; cambiar estados; agregar notas; buscar, filtrar, paginar y exportar CSV. |
| `demos/unihelp/` | Feed, publicación y edición, respuestas, votos, solución aceptada, grupos, perfiles, tienda, notificaciones y Campus Market con reservas y chat local. |
| `demos/smartpos/` | Ventas, gastos, caja, fiados, abonos, envases, historial, catálogo y entrada por voz según soporte del navegador. |
| `demos/codeward/` | Patrones sobre snippets, caso ficticio para URLs, historial, políticas y exportación JSON, Markdown y SARIF. |

Los datos son ficticios. Las modificaciones se guardan bajo claves `portfolio-demo-<aplicación>-*`. “Reiniciar demo” borra únicamente los cambios de la aplicación actual. No se conectan bases de datos reales, OAuth, Firebase, Gemini, correo o notificaciones push. El asistente de SmartPOS usa un parser de ejemplo, con confirmación editable; CodeWard utiliza cinco expresiones de ejemplo y no ejecuta escáneres OSS ni descarga repositorios. Las demos conservan el idioma español de las aplicaciones; los enlaces y la barra de navegación contemplan la versión inglesa del portafolio.

Los archivos listos para publicar están en `demos/`; el portafolio sigue funcionando con cualquier servidor estático. Para modificar y regenerar las demos:

```sh
cd demo-src
npm ci
npm run build
```

Las fuentes y adaptadores locales están en `demo-src/`. El build conserva los componentes React originales, divide las secciones de Sherly con importaciones dinámicas y genera rutas de assets relativas. Los estilos y las plantillas del CRM proceden de su exportación pública y mantienen su identidad ClientManager. No se incluyen credenciales ni configuración de servicios de producción.

Validación de las demos: compilación de producción, sintaxis JavaScript y flujos de navegador (publicación/respuesta/voto/solución, reservas, ventas/abonos/catálogo, seguimiento CRM y exportaciones). Revisadas a 320, 390, 768 y 1440 px, sin desbordamiento horizontal tras corregir la tabla móvil del CRM, el campo de órdenes de SmartPOS y la navegación de CodeWard. Verificados enlaces y capturas en español e inglés.
