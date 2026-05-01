const pool = require('../config/db');

// GET /api/users - Get all users (excluding owner)
const getAllUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, username, email, role, status, created_at
       FROM users WHERE role != 'owner'
       ORDER BY created_at DESC`
    );
    res.json({ success: true, users: result.rows });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch users.' });
  }
};

// PUT /api/users/:id/block - Toggle block/unblock user
const toggleBlockUser = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await pool.query('SELECT * FROM users WHERE id = $1', [id]);
    if (user.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }
    if (user.rows[0].role === 'owner') {
      return res.status(403).json({ success: false, message: 'Cannot block the owner account.' });
    }

    const newStatus = user.rows[0].status === 'active' ? 'blocked' : 'active';
    const result = await pool.query(
      'UPDATE users SET status = $1 WHERE id = $2 RETURNING id, username, email, role, status',
      [newStatus, id]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, `User ${newStatus === 'blocked' ? 'Blocked' : 'Unblocked'}`,
       `User ${user.rows[0].username} has been ${newStatus}`]
    );

    res.json({
      success: true,
      message: `User ${newStatus === 'blocked' ? 'blocked' : 'unblocked'} successfully.`,
      user: result.rows[0]
    });
  } catch (err) {
    console.error('Block user error:', err);
    res.status(500).json({ success: false, message: 'Failed to update user status.' });
  }
};

// GET /api/reports - Get user activity reports
const getReports = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT r.*, u.username, u.email
      FROM reports r
      LEFT JOIN users u ON r.user_id = u.id
      ORDER BY r.created_at DESC
      LIMIT 100
    `);
    res.json({ success: true, reports: result.rows });
  } catch (err) {
    console.error('Get reports error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch reports.' });
  }
};

// GET /api/users/stats
const getUserStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) AS total_users,
        COUNT(CASE WHEN status = 'active' THEN 1 END) AS active_users,
        COUNT(CASE WHEN status = 'blocked' THEN 1 END) AS blocked_users
      FROM users WHERE role != 'owner'
    `);
    res.json({ success: true, stats: stats.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch user stats.' });
  }
};

module.exports = { getAllUsers, toggleBlockUser, getReports, getUserStats };
