const pool = require('../config/db');
const { getDivisionByRating } = require('../utils/divisions');

exports.createUser = async (req, res) => {
    const { email, nickname, region, role } = req.body;

    if (!email || !nickname || !region || !role) {
        return res.status(400).json({ error: 'Missing fields' });
    }

    try {
        const rating = 1000;
        const division = getDivisionByRating(rating);

        await pool.query(
            `INSERT INTO users (email, nickname, region, role, rating, division)
   VALUES (?, ?, ?, ?, ?, ?)`,
            [email, nickname, region, role, rating, division]
        );


        const [rows] = await pool.query(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        res.status(201).json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'User creation failed' });
    }
};

exports.getUsers = async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT id, nickname, region, role, rating, division, reputation
       FROM users
       ORDER BY rating DESC`
        );

        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch users' });
    }
};
