const pool = require('../config/db');

// GET /api/orders - Get all orders with details
const getAllOrders = async (req, res) => {
  const { status } = req.query;
  try {
    let query = `
      SELECT o.*, 
        p.name AS product_name, p.price AS unit_price,
        u.username, u.email
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      LEFT JOIN users u ON o.user_id = u.id
    `;
    const params = [];

    if (status) {
      query += ' WHERE o.status = $1';
      params.push(status);
    }

    query += ' ORDER BY o.created_at DESC';
    const result = await pool.query(query, params);
    res.json({ success: true, orders: result.rows });
  } catch (err) {
    console.error('Get orders error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch orders.' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      `SELECT o.*, p.name AS product_name, u.username
       FROM orders o
       LEFT JOIN products p ON o.product_id = p.id
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    res.json({ success: true, order: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// PUT /api/orders/:id/accept - Accept an order
const acceptOrder = async (req, res) => {
  const { id } = req.params;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (order.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (order.rows[0].status !== 'pending') {
      return res.status(400).json({ success: false, message: `Order is already ${order.rows[0].status}.` });
    }

    const result = await pool.query(
      `UPDATE orders SET status = 'accepted', updated_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *`,
      [id]
    );

    // Create payment record
    await pool.query(
      'INSERT INTO payments (order_id, amount, status) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING',
      [id, order.rows[0].total_price, 'pending']
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Order Accepted', `Order #${id} accepted by owner`]
    );

    res.json({ success: true, message: 'Order accepted successfully.', order: result.rows[0] });
  } catch (err) {
    console.error('Accept order error:', err);
    res.status(500).json({ success: false, message: 'Failed to accept order.' });
  }
};

// PUT /api/orders/:id/cancel - Cancel an order
const cancelOrder = async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;
  try {
    const order = await pool.query('SELECT * FROM orders WHERE id = $1', [id]);
    if (order.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found.' });
    }
    if (['cancelled', 'completed'].includes(order.rows[0].status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel an order with status: ${order.rows[0].status}.` });
    }

    const result = await pool.query(
      `UPDATE orders SET status = 'cancelled', notes = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *`,
      [reason || 'Cancelled by owner', id]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Order Cancelled', `Order #${id} cancelled. Reason: ${reason || 'Not specified'}`]
    );

    res.json({ success: true, message: 'Order cancelled successfully.', order: result.rows[0] });
  } catch (err) {
    console.error('Cancel order error:', err);
    res.status(500).json({ success: false, message: 'Failed to cancel order.' });
  }
};

// GET /api/orders/stats
const getOrderStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) AS total_orders,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) AS pending_orders,
        COUNT(CASE WHEN status = 'accepted' THEN 1 END) AS accepted_orders,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelled_orders,
        COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed_orders,
        SUM(total_price) AS total_revenue
      FROM orders
    `);
    res.json({ success: true, stats: stats.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch order stats.' });
  }
};

module.exports = { getAllOrders, getOrderById, acceptOrder, cancelOrder, getOrderStats };
