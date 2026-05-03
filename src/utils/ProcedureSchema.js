const { z } = require('zod');
const formatZodErrors = require("./zodFormatError");

const createProcedureSchema = z.object({

    code: z.string()
        .min(3, "El código debe tener al menos 3 caracteres")
        .max(10, "El código es demasiado largo"),
    name: z.string()
        .min(1, "El nombre es obligatorio"),
    minuteDuration: z.number()
        .int("Debe ser un número entero")
        .positive("La duración debe ser mayor a 0"),
    cost: z.number()
        .nonnegative("El costo no puede ser negativo")
});
/*
// 1. Schema para Crear (POST) - Validamos el body
const createProcedureSchema = z.object({
    ...procedureBase
});
*/

module.exports = {
    createProcedureSchema
};