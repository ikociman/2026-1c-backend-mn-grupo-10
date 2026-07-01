[![Review Assignment Due Date](https://classroom.github.com/assets/deadline-readme-button-22041afd0340ce965d47ae6ef1cefeee28c7c493a6346c4f15d667ab976d596c.svg)](https://classroom.github.com/a/Hp1cF9Q4)
# 2026 1C - TP BACKEND

[Enunciado](https://docs.google.com/document/d/1U5EYxgEFmlcIr6KldAwtHsrHBdGdVMfGUFunTRVTvwI/edit?usp=sharing)

## [Guia de deploy](https://docs.google.com/document/d/1fKfCyfdWuEKB2RzQnwVup42R4VjGYoqGhjriREss9F4/edit?tab=t.0#heading=h.iq2mfl4ea8bz)  

## [Link del deploy](https://two026-1c-backend-mn-grupo-10.onrender.com/)

## Decisiones de Modelo

- El dominio es anémico.
- Los Service orquestan los casos de uso y ejecutan la lógica de negocio.

## Decisiones de Diseño

- En el CRUD de la reserva de turnos (appointment) tratamos el DELETE como un cambio de estado del turno y no lo borramos.
- En el CRUD de la reserva de turnos (appointment) el estado de CANCELED no puede ser aplicado por el PATCH, debido a que es tarea del DELETE por lo mencionado arriba.
- El alta de turnos (appointment) se da a medida que se genera una solicitud en la agenda, es por eso que el estado de AVAILABLE no está disponible para la asignación.
- Tanto las Disponibilidades (availability) como los Turnos estan acoplados a una Sede (headquarter) en específico.
- Desnormalizamos el costo del turno para poder tener un historial consistente si en un futuro se desea generar reportes o modificar la duración o costo de los tipos de turno (Practica / Especialidad).
- Dentro de la capa repository de Appointment, especificamente en el GET, se aplican los filtros dentro de ésta misma capa, debido que al no contar con una base de datos externa, éstos filtros tienen que ser realizados manualmente.
- Los métodos de validación de los Appointments, se realizaron de forma externa al método principal de los endpoints, en la capa de Repository/Service para mayor legibilidad del código.

## GitFlow

Se trabaja principalmente en la rama `develop`, de la cual surgen las distintas branches para las respectivas `features`, si está todo correcto se mergea con `develop` y luego esta última se mergea con `main` antes de cada entrega.

Imagen de ejemplo:![git flow](gitFlowExample.png)
