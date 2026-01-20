const pool = require('../config/db');

exports.createMatch = async (req, res) => {
    const { map, region, scheduled_at } = req.body;

    if (!map || !region) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    try {
        const [result] = await pool.query(
            `INSERT INTO matches (map, region, scheduled_at)
       VALUES (?, ?, ?)`,
            [map, region, scheduled_at || null]
        );

        res.status(201).json({
            id: result.insertId,
            map,
            region,
            status: 'open'
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create match' });
    }
};

exports.joinMatch = async (req, res) => {
    const matchId = req.params.id;
    const { user_id, team } = req.body;

    if (!user_id || !team) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    try {
        await pool.query(
            `INSERT INTO match_players (match_id, user_id, team)
       VALUES (?, ?, ?)`,
            [matchId, user_id, team]
        );

        res.json({ message: 'Joined match' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to join match' });
    }
};

const { getDivisionByRating } = require('../utils/divisions');

exports.finishMatch = async (req, res) => {
    const matchId = req.params.id;
    const { winningTeam } = req.body; // 'A' o 'B'

    if (!winningTeam) {
        return res.status(400).json({ error: 'Missing winningTeam' });
    }

    const connection = await pool.getConnection();

    try {
        await connection.beginTransaction();

        // 1. Marcar partida como finalizada
        await connection.query(
            `UPDATE matches SET status = 'finished' WHERE id = ?`,
            [matchId]
        );

        // 2. Obtener jugadores
        const [players] = await connection.query(
            `SELECT mp.user_id, mp.team, u.rating
       FROM match_players mp
       JOIN users u ON u.id = mp.user_id
       WHERE mp.match_id = ?`,
            [matchId]
        );

        // 3. Calcular cambios
        for (const player of players) {
            let ratingChange = 0;
            let result = 'draw';

            if (player.team === winningTeam) {
                ratingChange = 25;
                result = 'win';
            } else {
                ratingChange = -25;
                result = 'lose';
            }

            const newRating = player.rating + ratingChange;
            const newDivision = getDivisionByRating(newRating);

            // 4. Actualizar jugador
            await connection.query(
                `UPDATE users
         SET rating = ?, division = ?
         WHERE id = ?`,
                [newRating, newDivision, player.user_id]
            );

            // 5. Guardar resultado
            await connection.query(
                `UPDATE match_players
         SET result = ?, rating_change = ?
         WHERE match_id = ? AND user_id = ?`,
                [result, ratingChange, matchId, player.user_id]
            );
        }

        await connection.commit();
        connection.release();

        res.json({ message: 'Match finished and ratings updated' });
    } catch (err) {
        await connection.rollback();
        connection.release();
        console.error(err);
        res.status(500).json({ error: 'Failed to finish match' });
    }
};
