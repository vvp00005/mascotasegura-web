---
theme: default
title: MascotaSegura · Grupo 4
info: Defensa de Fundamentos de Ingeniería del Software
aspectRatio: 16/9
colorSchema: night
transition: none
presenter: true
layout: none
---

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-01-1.png" alt="Mapa general de casos de uso" style="position: absolute; left: 20.19310%; top: 1.60000%; width: 59.61128%; height: 96.80000%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 1 | DIAPOSITIVA 1: Mapa general de casos de uso
Tiempo: 30 s | Cronómetro: 0:00–0:30
Fuente: prac4G46.pdf, pág. 13 (apartado 10)

SEÑALAR: Actores a la izquierda, especializaciones y límite del sistema.

GUION ORAL
Buenos días. Somos el grupo 46 y presentamos MascotaSegura, un sistema diseñado para facilitar la recuperación de mascotas perdidas. En este diagrama aparecen los ocho casos de uso. Usuario reúne las funcionalidades comunes, mientras que Encontrador y Propietario especializan ese actor. Así evitamos duplicar asociaciones y distinguimos quién puede publicar una mascota encontrada o perdida y quién puede marcarla como recuperada.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-02-1.png" alt="Registrarse" style="position: absolute; left: 1.65000%; top: 37.58784%; width: 24.37500%; height: 24.82431%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-02-2.png" alt="Registrarse" style="position: absolute; left: 36.59941%; top: 1.86667%; width: 52.35117%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 1 | DIAPOSITIVA 2: Registrarse
Tiempo: 35 s | Cronómetro: 0:30–1:05
Fuente: prac4G46.pdf, pág. 13 y 27

SEÑALAR: Señalad InterfazRegistro, ControladorRegistro, loop y alt.

GUION ORAL
El registro es el punto de partida. El usuario solicita el formulario e introduce nombre, correo, contraseña y zona habitual. La interfaz transmite los datos al controlador, que valida su formato y comprueba si el correo existe. El fragmento loop permite repetir el intento mientras el registro no se complete. Dentro, alt distingue datos incorrectos, correo registrado y éxito. Solo en esta última alternativa se crea el nuevo Usuario. Separamos así la interacción de la lógica de validación.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-03-1.png" alt="Publicar mascota perdida" style="position: absolute; left: 1.65000%; top: 39.28680%; width: 24.37500%; height: 21.42636%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-03-2.png" alt="Publicar mascota perdida" style="position: absolute; left: 29.42344%; top: 1.86665%; width: 66.70311%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 1 | DIAPOSITIVA 3: Publicar mascota perdida
Tiempo: 35 s | Cronómetro: 1:05–1:40
Fuente: prac4G46.pdf, pág. 15 y 34

SEÑALAR: Mostrad la creación de Publicación y la condición de coincidencias.

GUION ORAL
El propietario publica la especie, descripción, fotografía y zona de pérdida. El controlador valida los datos y contempla dos errores: información obligatoria incompleta o fotografía no válida. Si los datos son correctos, se crea la publicación activa y se buscan coincidencias con mascotas encontradas. Cuando existen posibles coincidencias, se genera la notificación. Así el usuario no necesita revisar todos los anuncios por su cuenta.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-04-1.png" alt="Publicar mascota encontrada" style="position: absolute; left: 1.65000%; top: 40.60843%; width: 24.37500%; height: 18.78311%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-04-2.png" alt="Publicar mascota encontrada" style="position: absolute; left: 36.97687%; top: 1.86667%; width: 51.59625%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 1 | DIAPOSITIVA 4: Publicar mascota encontrada
Tiempo: 30 s | Cronómetro: 1:40–2:10
Fuente: prac4G46.pdf, pág. 15 y 31

SEÑALAR: Comparad actor, validaciones y búsqueda del tipo contrario.

GUION ORAL
La publicación de una mascota encontrada comparte el mismo patrón, pero el actor es Encontrador y la búsqueda se dirige a las publicaciones de mascotas perdidas. En el alt diferenciamos datos incompletos, fotografía no válida y creación correcta. Tras crear la publicación, la búsqueda puede producir un aviso a los propietarios. Los dos casos reflejan funciones distintas con una lógica de validación similar.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-05-1.png" alt="Actividades: publicar mascota encontrada" style="position: absolute; left: 20.96365%; top: 1.60000%; width: 58.07019%; height: 96.80000%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 1 | DIAPOSITIVA 5: Actividades: publicar mascota encontrada
Tiempo: 50 s | Cronómetro: 2:10–3:00
Fuente: prac4G46.pdf, pág. 21

SEÑALAR: Recorred las dos particiones, las guardas y las barras fork/join.

GUION ORAL
En este diagrama de actividades distinguimos las acciones del encontrador y de MascotaSegura mediante dos particiones. Las decisiones comprueban si faltan datos o si la fotografía es inválida; en ambos casos se vuelve a introducir la información. Con datos válidos, el fork divide el flujo en registrar la publicación y buscar coincidencias. El join sincroniza ambos caminos antes de notificar. Este paralelismo exige que la búsqueda pueda trabajar con los datos ya validados sin depender del registro definitivo; si no fuera así, habría que secuenciar esas tareas. Una vez creadas las publicaciones, mi compañero explicará cómo se gestionan las coincidencias.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-06-1.png" alt="Ver coincidencias" style="position: absolute; left: 1.65000%; top: 39.93472%; width: 24.37500%; height: 20.13053%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-06-2.png" alt="Ver coincidencias" style="position: absolute; left: 39.41618%; top: 1.86667%; width: 46.71765%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 2 | DIAPOSITIVA 6: Ver coincidencias
Tiempo: 45 s | Cronómetro: 3:00–3:45
Fuente: prac4G46.pdf, pág. 14 y 28

SEÑALAR: Mostrad el alt de publicaciones, par de filtros y punto de extensión.

GUION ORAL
La funcionalidad central es ver coincidencias. El usuario selecciona una publicación activa y el controlador busca publicaciones del tipo contrario. El diagrama representa el filtrado por especie y zona, y contempla tanto la ausencia de publicaciones como la ausencia de resultados. Una coincidencia es una posibilidad, no una identificación definitiva. El usuario puede consultar su detalle y decidir si contacta. Hemos utilizado extend porque Contactar es un comportamiento opcional: Ver coincidencias puede finalizar sin ejecutarlo. La condición y el punto de extensión quedan reflejados en el caso de uso.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-07-1.png" alt="Contactar con la otra persona" style="position: absolute; left: 1.65000%; top: 37.79503%; width: 24.37500%; height: 24.40992%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-07-2.png" alt="Contactar con la otra persona" style="position: absolute; left: 34.99821%; top: 1.86667%; width: 55.55358%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 2 | DIAPOSITIVA 7: Contactar con la otra persona
Tiempo: 35 s | Cronómetro: 3:45–4:20
Fuente: prac4G46.pdf, pág. 14 y 29

SEÑALAR: Indicad loop, cancelación, validar y estadoActiva.

GUION ORAL
Para contactar reutilizamos la interfaz y el controlador de coincidencias. El usuario escribe un mensaje y puede cancelar antes de enviarlo. El controlador comprueba el contenido y consulta si la publicación continúa activa. El loop permite corregir un mensaje vacío y el alt distingue ese error, una publicación inactiva y un envío correcto. Esta comprobación es importante porque la publicación podría haber cambiado de estado desde que el usuario consultó la coincidencia.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-08-1.png" alt="Recibir notificación de coincidencia" style="position: absolute; left: 1.65000%; top: 40.09707%; width: 24.37500%; height: 19.80585%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-08-2.png" alt="Recibir notificación de coincidencia" style="position: absolute; left: 39.04540%; top: 1.86667%; width: 47.45919%; height: 96.26667%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 2 | DIAPOSITIVA 8: Recibir notificación de coincidencia
Tiempo: 40 s | Cronómetro: 4:20–5:00
Fuente: prac4G46.pdf, pág. 14 y 30

SEÑALAR: Señalad el evento detectada(), la creación, loop (1,3) y opt.

GUION ORAL
En este caso la interacción se inicia por la detección de una coincidencia, no por una petición del usuario. El controlador obtiene el resumen de la coincidencia y crea una notificación. El loop representa hasta tres intentos de envío mientras esté pendiente. Si el fallo persiste, queda pendiente en el área del usuario, según nuestra historia de uso. Los fragmentos opt representan el aviso cuando el envío funciona y la consulta del detalle si el usuario abre la notificación. Si no la abre, permanece sin leer.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-09-1.png" alt="Comunicación: contactar" style="position: absolute; left: 17.02416%; top: 1.60000%; width: 65.94919%; height: 96.80000%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 2 | DIAPOSITIVA 9: Comunicación: contactar
Tiempo: 30 s | Cronómetro: 5:00–5:30
Fuente: prac4G46.pdf, pág. 36 (apartado 40)

SEÑALAR: Seguid los enlaces Usuario → interfaz → controlador → Coincidencia.

GUION ORAL
Este diagrama de comunicación representa el caso de contactar desde otra perspectiva. El de secuencia resalta el orden temporal mediante líneas de vida; aquí se resaltan los enlaces entre los participantes. La numeración de mensajes y submensajes conserva el orden de la interacción. Por ejemplo, enviar el mensaje conduce a su validación y a comprobar el estado de la publicación. No es una funcionalidad nueva, sino una vista complementaria.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-10-1.png" alt="Colaboración: realización de Ver coincidencias" style="position: absolute; left: 9.20263%; top: 1.60000%; width: 81.59226%; height: 96.80000%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 2 | DIAPOSITIVA 10: Colaboración: realización de Ver coincidencias
Tiempo: 35 s | Cronómetro: 5:30–6:05
Fuente: prac4G46.pdf, pág. 41 (apartado 48)

SEÑALAR: Señalad la elipse discontinua, realize y los tres estereotipos.

GUION ORAL
Aquí mostramos la realización del caso Ver coincidencias. La relación realize vincula la colaboración de clases de análisis con el caso de uso que implementa su comportamiento. Boundary identifica la interfaz con el actor; control coordina la lógica de búsqueda; y entity representa los conceptos del dominio, Publicación y Coincidencia. Esta distribución separa las responsabilidades y permite reutilizar los participantes en diferentes interacciones. A continuación, mi compañero explicará cómo se cierra la búsqueda y cómo se integra el modelo.

PREPARACIÓN: Confirmar con el profesor que esta realización, titulada «Diagrama de clases» en el informe, cumple el requisito de colaboración.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-11-1.png" alt="Consultar historial de publicaciones" style="position: absolute; left: 1.65000%; top: 40.70210%; width: 24.37500%; height: 18.59580%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-11-2.png" alt="Consultar historial de publicaciones" style="position: absolute; left: 27.15000%; top: 2.62794%; width: 71.25001%; height: 94.74409%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 3 | DIAPOSITIVA 11: Consultar historial de publicaciones
Tiempo: 30 s | Cronómetro: 6:05–6:35
Fuente: prac4G46.pdf, pág. 15 y 32

SEÑALAR: Mostrad delUsuario(), la alternativa sin publicaciones y detalle().

GUION ORAL
El historial permite consultar las publicaciones propias, tanto pasadas como activas. La interfaz envía la petición al controlador, que recupera las publicaciones asociadas al usuario. El fragmento alt distingue un historial vacío de uno que contiene resultados. En este segundo caso el usuario puede seleccionar una publicación y consultar su detalle. Así mantenemos el seguimiento incluso después de finalizar una búsqueda.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-12-1.png" alt="Marcar mascota como recuperada" style="position: absolute; left: 1.65000%; top: 39.15763%; width: 24.37500%; height: 21.68473%; object-fit: fill; max-width: none;" />
  <img src="./assets/diapositiva-12-2.png" alt="Marcar mascota como recuperada" style="position: absolute; left: 32.50558%; top: 1.86667%; width: 60.53883%; height: 96.26665%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 3 | DIAPOSITIVA 12: Marcar mascota como recuperada
Tiempo: 40 s | Cronómetro: 6:35–7:15
Fuente: prac4G46.pdf, pág. 15 y 33

SEÑALAR: Señalad pedirConfirmación, alt y cerrarCoincidencias().

GUION ORAL
El propietario selecciona una publicación de mascota perdida y solicita marcarla como recuperada. Antes del cambio, el sistema pide confirmación. El fragmento alt distingue si confirma o cancela. Si confirma, Publicación ejecuta marcarRecuperada y cierra sus coincidencias; si cancela, no se modifica el estado. Esta decisión evita cierres accidentales y mantiene la coherencia: una mascota recuperada ya no debe generar nuevas coincidencias ni notificaciones sobre esa publicación.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-13-1.png" alt="Máquina de estados: Publicación" style="position: absolute; left: 1.12500%; top: 3.74111%; width: 97.74751%; height: 92.51777%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 3 | DIAPOSITIVA 13: Máquina de estados: Publicación
Tiempo: 45 s | Cronómetro: 7:15–8:00
Fuente: prac4G46.pdf, pág. 26 (apartado 29)

SEÑALAR: Recorred Activa, Con coincidencia, Caducada y Recuperada; guardas y evento temporal.

GUION ORAL
Elegimos Publicación porque tiene un ciclo de vida relevante: sus operaciones dependen de su estado. Comienza activa y puede pasar a tener coincidencias. Si se descarta la última coincidencia, vuelve a activa. Puede marcarse recuperada desde ambos estados mediante confirmación, cerrando las coincidencias. También se contempla la caducidad tras treinta días sin coincidencias. Las guardas y los eventos determinan cuándo se puede realizar cada transición. A diferencia de Usuario, que no tiene estados con reglas distintas en nuestras historias, Publicación sí necesita una máquina de estados.
-->

---

## layout: none

<div style="position: absolute; inset: 0; background: white; overflow: hidden;">
  <img src="./assets/diapositiva-14-1.png" alt="Diagrama de clases de análisis completo" style="position: absolute; left: 1.12500%; top: 16.33962%; width: 97.74751%; height: 67.32075%; object-fit: fill; max-width: none;" />
</div>

<!--
PORTAVOZ 3 | DIAPOSITIVA 14: Diagrama de clases de análisis completo
Tiempo: 75 s | Cronómetro: 8:00–9:15
Fuente: prac4G46.pdf, pág. 45 (apartado 55)

SEÑALAR: De arriba abajo: entidades grises, controles verdes, interfaces moradas. Señalad asociaciones y multiplicidades visibles.

GUION ORAL
Para terminar, este diagrama integra la estructura del sistema. En la parte superior encontramos las entidades Usuario, Publicación, Coincidencia y Notificación, que representan la información del dominio. Usuario se relaciona con sus publicaciones; las publicaciones se relacionan con las coincidencias y estas con las notificaciones. Las multiplicidades expresan cuántos objetos pueden participar en una asociación. En verde se encuentran los controladores, responsables de coordinar los casos de uso, y en morado las interfaces, encargadas de la interacción con los actores. Podemos observar la reutilización del controlador de coincidencias para consultar y contactar, y la presencia de Publicación en el historial, las dos publicaciones y la recuperación. Con ello relacionamos la estructura estática del modelo de análisis con los comportamientos que hemos explicado en los diagramas de secuencia, actividades y estados. MascotaSegura queda así modelado desde el registro hasta el cierre de la búsqueda. Muchas gracias.

PREPARACIÓN: Revisar multiplicidades exactas en Visual Paradigm. No inventar valores si no se distinguen en pantalla.
-->
