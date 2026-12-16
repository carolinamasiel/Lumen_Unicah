const { z } = require('zod');
const servicio = require('../services/actividadesSemanales.service');

const esquemaActividad = z.object({
    id_periodo: z.number().int().positive().max(2147483647),
    titulo: z.string().trim().min(3).max(250),
    horario: z.string().trim().min(1).max(250),
    lugar: z.string().trim().min(1).max(250),
    responsable: z.string().trim().min(1).max(250),
    activo: z.boolean().optional()
});

const esquemaEstado = z.object({
    activo: z.boolean()
});

function validarId(valor) {
    if (typeof valor !== 'string' || !/^\d+$/.test(valor)) {
        return null;
    }

    const id = Number(valor);

    return Number.isInteger(id) && id > 0 && id <= 2147483647
        ? id
        : null;
}

function responderError(res, error) {
    if (error.code === '23503') {
        return res.status(400).json({
            estado: 'error',
            mensaje: 'El período académico no existe.'
        });
    }

    if (error.code === '22001') {
        return res.status(400).json({
            estado: 'error',
            mensaje: 'Uno de los campos supera la longitud permitida.'
        });
    }

    console.error(error);

    return res.status(500).json({
        estado: 'error',
        mensaje: 'Ocurrió un error al gestionar la actividad semanal.'
    });
}

async function listar(req, res) {
    try {
        let idPeriodo;

        if (req.query.id_periodo !== undefined) {
            idPeriodo = validarId(req.query.id_periodo);

            if (!idPeriodo) {
                return res.status(400).json({
                    estado: 'error',
                    mensaje: 'Período académico inválido.'
                });
            }
        }

        const actividades =
            await servicio.listarActividadesSemanales(idPeriodo);

        return res.json({
            estado: 'ok',
            actividades
        });

    } catch (error) {
        return responderError(res, error);
    }
}

async function obtener(req, res) {
    try {
        const id = validarId(req.params.id);

        if (!id) {
            return res.status(400).json({
                estado: 'error',
                mensaje: 'Identificador inválido.'
            });
        }

        const actividad =
            await servicio.obtenerActividadSemanalPorId(id);

        if (!actividad) {
            return res.status(404).json({
                estado: 'error',
                mensaje: 'Actividad no encontrada.'
            });
        }

        return res.json({
            estado: 'ok',
            actividad
        });

    } catch (error) {
        return responderError(res, error);
    }
}

async function crear(req, res) {
    try {
        const validacion = esquemaActividad.safeParse(req.body);

        if (!validacion.success) {
            return res.status(400).json({
                estado: 'error',
                mensaje: 'Revisa los campos del formulario.'
            });
        }

        const actividad =
            await servicio.crearActividadSemanal(validacion.data);

        return res.status(201).json({
            estado: 'ok',
            mensaje: 'Actividad semanal registrada correctamente.',
            actividad
        });

    } catch (error) {
        return responderError(res, error);
    }
}

async function actualizar(req, res) {
    try {
        const id = validarId(req.params.id);
        const validacion = esquemaActividad.safeParse(req.body);

        if (!id || !validacion.success) {
            return res.status(400).json({
                estado: 'error',
                mensaje: 'Revisa los datos de la actividad.'
            });
        }

        const actividad =
            await servicio.actualizarActividadSemanal(
                id,
                validacion.data
            );

        if (!actividad) {
            return res.status(404).json({
                estado: 'error',
                mensaje: 'Actividad no encontrada.'
            });
        }

        return res.json({
            estado: 'ok',
            mensaje: 'Actividad semanal actualizada correctamente.',
            actividad
        });

    } catch (error) {
        return responderError(res, error);
    }
}

async function cambiarEstado(req, res) {
    try {
        const id = validarId(req.params.id);
        const validacion = esquemaEstado.safeParse(req.body);

        if (!id || !validacion.success) {
            return res.status(400).json({
                estado: 'error',
                mensaje: 'Estado o identificador inválido.'
            });
        }

        const actividad =
            await servicio.cambiarEstadoActividadSemanal(
                id,
                validacion.data.activo
            );

        if (!actividad) {
            return res.status(404).json({
                estado: 'error',
                mensaje: 'Actividad no encontrada.'
            });
        }

        return res.json({
            estado: 'ok',
            mensaje: actividad.activo
                ? 'Actividad activada correctamente.'
                : 'Actividad desactivada correctamente.',
            actividad
        });

    } catch (error) {
        return responderError(res, error);
    }
}

module.exports = {
    listar,
    obtener,
    crear,
    actualizar,
    cambiarEstado
};