const pool = require('../config/database');

async function listarActividadesSemanales(idPeriodo) {
    if (idPeriodo != null) {
        const resultado = await pool.query(
            `SELECT *
             FROM actividades_semanales
             WHERE id_periodo = $1
             ORDER BY activo DESC, titulo ASC`,
            [idPeriodo]
        );

        return resultado.rows;
    }

    const resultado = await pool.query(
        `SELECT *
         FROM actividades_semanales
         ORDER BY activo DESC, titulo ASC`
    );

    return resultado.rows;
}

async function obtenerActividadSemanalPorId(id) {
    const resultado = await pool.query(
        `SELECT *
         FROM actividades_semanales
         WHERE id_actividad_semanal = $1`,
        [id]
    );

    return resultado.rows[0] || null;
}

async function crearActividadSemanal(datos) {
    const resultado = await pool.query(
        `INSERT INTO actividades_semanales (
            id_periodo,
            titulo,
            horario,
            lugar,
            responsable,
            activo
        )
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            datos.id_periodo,
            datos.titulo,
            datos.horario,
            datos.lugar,
            datos.responsable,
            datos.activo ?? true
        ]
    );

    return resultado.rows[0];
}

async function actualizarActividadSemanal(id, datos) {
    const resultado = await pool.query(
        `UPDATE actividades_semanales
         SET id_periodo = $1,
             titulo = $2,
             horario = $3,
             lugar = $4,
             responsable = $5
         WHERE id_actividad_semanal = $6
         RETURNING *`,
        [
            datos.id_periodo,
            datos.titulo,
            datos.horario,
            datos.lugar,
            datos.responsable,
            id
        ]
    );

    return resultado.rows[0] || null;
}

async function cambiarEstadoActividadSemanal(id, activo) {
    const resultado = await pool.query(
        `UPDATE actividades_semanales
         SET activo = $1
         WHERE id_actividad_semanal = $2
         RETURNING *`,
        [activo, id]
    );

    return resultado.rows[0] || null;
}

module.exports = {
    listarActividadesSemanales,
    obtenerActividadSemanalPorId,
    crearActividadSemanal,
    actualizarActividadSemanal,
    cambiarEstadoActividadSemanal
};