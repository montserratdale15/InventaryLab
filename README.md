# 📦 InventaryLab

**Sistema Inteligente de Gestión de Inventarios, Préstamos y Trazabilidad de Recursos de Formación**

InventaryLab es una solución orientada a centralizar y facilitar la administración de los materiales, herramientas, kits y equipos utilizados en los ambientes de formación y en el Centro de Acopio. Su propósito es mejorar el control de existencias, gestionar préstamos y devoluciones, conocer la ubicación de los recursos y conservar el historial de sus movimientos.

> **Estado del repositorio:** la página de GitHub consultada no contiene todavía archivos del proyecto. Por esta razón, este README documenta el alcance funcional definido para InventaryLab, sin asumir tecnologías, comandos de instalación ni una estructura de carpetas que aún no han sido confirmados.

---

## 🎯 Objetivo

Desarrollar un sistema que permita administrar de manera centralizada los recursos de formación, mantener actualizada su disponibilidad y ofrecer información confiable sobre sus movimientos, responsables y ubicación.

## ✨ Funcionalidades principales

- **Gestión de inventario:** registrar materiales, herramientas, kits y equipos con código único, nombre, categoría, cantidad, estado y ubicación.
- **Consulta de existencias:** buscar elementos por nombre y filtrar por categoría o ubicación.
- **Registro de ingresos:** registrar cantidades recibidas, fecha, procedencia y responsable.
- **Control de salidas y consumos:** gestionar la entrega de materiales, asociándola con la ficha, finalidad, solicitante, autorizador y responsable de entrega.
- **Préstamos:** registrar quién entrega, quién recibe, quién autoriza y la fecha prevista de devolución.
- **Devoluciones:** registrar la fecha real, el estado físico del recurso y las observaciones correspondientes.
- **Trazabilidad:** consultar el historial de ingresos, traslados, préstamos, devoluciones e incidencias.
- **Reportes e indicadores:** facilitar el seguimiento de existencias y movimientos para apoyar la toma de decisiones.
- **Administración de usuarios y roles:** controlar el acceso según las responsabilidades de cada usuario.

## 🧩 Módulos del sistema

| Módulo | Descripción |
|---|---|
| Inventario | Registro, consulta y actualización de los recursos. |
| Ingresos | Control de materiales y equipos que ingresan al inventario. |
| Salidas y consumos | Registro de materiales entregados para actividades de formación. |
| Préstamos | Control de equipos y herramientas entregados temporalmente. |
| Devoluciones | Cierre de préstamos y actualización del estado de los recursos. |
| Trazabilidad | Consulta del historial de movimientos e incidencias. |
| Reportes | Consulta de existencias, consumos y movimientos. |
| Usuarios y roles | Administración de usuarios y permisos. |

## 👥 Roles y participantes

Los siguientes perfiles se desprenden de las responsabilidades descritas en el caso:

- **Administrador:** administra el inventario y consulta la trazabilidad de los recursos.
- **Encargado de inventario o almacén:** registra elementos, consulta existencias y mantiene actualizados los movimientos.
- **Encargado del Centro de Acopio:** gestiona préstamos y devoluciones.
- **Instructor:** solicita materiales de consumo para las actividades de formación.

Los permisos específicos de cada rol deberán definirse e implementarse en el sistema.

## 📋 Historias de usuario contempladas

| ID | Historia / necesidad |
|---|---|
| HU-01 | Registrar nuevos elementos de inventario. |
| HU-02 | Consultar elementos disponibles por nombre, ubicación y categoría. |
| HU-03 | Registrar préstamos de equipos y herramientas. |
| HU-04 | Registrar devoluciones y actualizar la disponibilidad. |
| HU-05 | Consultar la trazabilidad e historial de movimientos. |

El alcance también contempla el registro de ingresos, las salidas de materiales de consumo y la consulta de movimientos y existencias por ubicación.

## ⚙️ Reglas de negocio

- **RN-01:** todo elemento debe tener un identificador único.
- **RN-02:** no se puede prestar un elemento que esté en estado *Prestado*, *Dañado* o *Dado de baja*.
- **RN-03:** toda salida de inventario debe estar autorizada por un responsable.
- **RN-04:** toda devolución debe registrar el estado físico del elemento.
- **RN-05:** cada movimiento debe guardar el usuario, la fecha, la hora y la acción realizada.
- **RN-06:** las cantidades del inventario nunca pueden ser negativas.

### Validaciones importantes

- No se permiten códigos de elementos duplicados.
- Las cantidades de ingreso deben ser mayores que cero.
- No se pueden entregar cantidades superiores a las existencias disponibles.
- La fecha prevista de devolución no puede ser anterior a la fecha de entrega.
- Los daños o pérdidas deben registrarse como novedades y no deben incrementar las existencias.
- Los traslados deben identificar el origen, el destino y el custodio.

## 🗂️ Priorización de funcionalidades

La priorización definida para el proyecto utiliza el método **MoSCoW**:

| Prioridad | Funcionalidades |
|---|---|
| **Must Have** | Registro y consulta de inventario, ingresos y salidas, préstamos y devoluciones. |
| **Should Have** | Trazabilidad histórica y dashboard de indicadores. |
| **Could Have** | Alertas de devolución y predicción de consumo mediante inteligencia artificial. |

## 🧪 Pruebas de aceptación contempladas

| Escenario | Resultado esperado |
|---|---|
| Registrar un portátil | El equipo queda guardado correctamente. |
| Registrar el préstamo de un kit de redes | El estado del elemento cambia a **Prestado**. |
| Registrar una devolución | El estado se actualiza según la condición registrada; si corresponde, queda **Disponible**. |
| Consultar el historial | Se muestran los movimientos asociados al elemento. |
| Registrar un elemento sin nombre | El sistema rechaza el registro. |
| Generar un reporte de consumos | Se genera un informe descargable. |

## 🛠️ Tecnologías

Las tecnologías y herramientas de desarrollo no están especificadas en el documento funcional disponible. Esta sección se actualizará cuando se confirme el stack utilizado por el proyecto.

- **Frontend:** por definir.
- **Backend:** por definir.
- **Base de datos:** por definir.
- **Herramientas de desarrollo:** por definir.

## 🚀 Instalación y ejecución

Los pasos de instalación se agregarán cuando estén definidos el lenguaje, los frameworks, las dependencias y la configuración de la base de datos.

De manera general, el proceso contemplará:

1. Clonar el repositorio.
2. Instalar las dependencias del proyecto.
3. Configurar las variables de entorno y la conexión a la base de datos.
4. Ejecutar las migraciones o el script de creación de la base de datos, si aplica.
5. Iniciar los servicios del sistema.

## 📁 Estructura del proyecto

La estructura de carpetas se documentará cuando el código fuente esté disponible en el repositorio.

## 🔐 Seguridad y auditoría

InventaryLab contempla la administración de usuarios y roles. Además, los movimientos del inventario deben conservar información de auditoría para identificar quién realizó cada acción y cuándo se llevó a cabo.

Las medidas concretas de autenticación, autorización y protección de datos dependerán de la implementación técnica.

## 🔮 Mejoras futuras

Entre las funcionalidades consideradas para futuras versiones se encuentran:

- Alertas de próximas fechas de devolución.
- Dashboard con indicadores de inventario.
- Predicción de consumo de materiales mediante inteligencia artificial.
- Ampliación de los reportes para facilitar el análisis de los recursos.

## 🤝 Contribución

Si deseas contribuir al proyecto:

1. Realiza un fork del repositorio.
2. Crea una rama para tu cambio.
3. Realiza tus modificaciones y agrega los commits correspondientes.
4. Envía un Pull Request describiendo los cambios realizados.

## 📄 Licencia

La licencia del proyecto está pendiente de definición. Hasta que se incluya un archivo `LICENSE`, no se debe asumir que el código cuenta con una licencia de uso o distribución.

---

**InventaryLab** — Control, organización y trazabilidad de los recursos de formación.
