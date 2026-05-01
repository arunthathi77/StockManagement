const pool = require('../config/db');

// GET /api/price - Get all products with prices
const getAllPrices = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, category, price, updated_at FROM products ORDER BY name ASC'
    );
    res.json({ success: true, products: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch prices.' });
  }
};

// PUT /api/price/:id - Update product price
const updatePrice = async (req, res) => {
  const { id } = req.params;
  const { price } = req.body;

  if (price === undefined || price < 0) {
    return res.status(400).json({ success: false, message: 'Valid price is required.' });
  }

  try {
    const existing = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const result = await pool.query(
      'UPDATE products SET price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [price, id]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Price Updated', `Price for ${existing.rows[0].name} updated to ₹${price}`]
    );

    res.json({ success: true, message: 'Price updated successfully.', product: result.rows[0] });
  } catch (err) {
    console.error('Update price error:', err);
    res.status(500).json({ success: false, message: 'Failed to update price.' });
  }
};

module.exports = { getAllPrices, updatePrice };
