const pool = require('../config/db');

// GET /api/payments - Get all payments
const getAllPayments = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT pay.*,
        o.total_price AS order_total,
        o.status AS order_status,
        p.name AS product_name,
        u.username
      FROM payments pay
      LEFT JOIN orders o ON pay.order_id = o.id
      LEFT JOIN products p ON o.product_id = p.id
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY pay.created_at DESC
    `);
    res.json({ success: true, payments: result.rows });
  } catch (err) {
    console.error('Get payments error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch payments.' });
  }
};

// PUT /api/payments/:id - Mark payment as paid/update status
const updatePaymentStatus = async (req, res) => {
  const { id } = req.params;
  const { status, payment_method } = req.body;

  const validStatuses = ['pending', 'paid', 'failed', 'refunded'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid payment status.' });
  }

  try {
    const existing = await pool.query('SELECT * FROM payments WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Payment not found.' });
    }

    const paidAt = status === 'paid' ? 'CURRENT_TIMESTAMP' : 'NULL';
    const result = await pool.query(
      `UPDATE payments SET
        status = $1,
        payment_method = COALESCE($2, payment_method),
        paid_at = ${paidAt}
       WHERE id = $3 RETURNING *`,
      [status, payment_method, id]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Payment Updated', `Payment #${id} marked as ${status}`]
    );

    res.json({ success: true, message: `Payment marked as ${status}.`, payment: result.rows[0] });
  } catch (err) {
    console.error('Update payment error:', err);
    res.status(500).json({ success: false, message: 'Failed to update payment.' });
  }
};

// GET /api/payments/stats
const getPaymentStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) AS total_payments,
        COUNT(CASE WHEN status = 'paid' THEN 1 END) AS paid_count,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_count,
        SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS total_collected,
        SUM(CASE WHEN status = 'pending' THEN amount ELSE 0 END) AS total_pending
      FROM payments
    `);
    res.json({ success: true, stats: stats.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch payment stats.' });
  }
};

module.exports = { getAllPayments, updatePaymentStatus, getPaymentStats };
