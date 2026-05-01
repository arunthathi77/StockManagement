const pool = require('../config/db');

// GET /api/stock - Get all products
const getAllProducts = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );
    res.json({ success: true, products: result.rows });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

// GET /api/stock/:id - Get single product
const getProductById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    res.json({ success: true, product: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// POST /api/stock - Add new product
const addProduct = async (req, res) => {
  const { name, category, quantity, price, min_stock } = req.body;

  if (!name) {
    return res.status(400).json({ success: false, message: 'Product name is required.' });
  }

  try {
    const result = await pool.query(
      `INSERT INTO products (name, category, quantity, price, min_stock)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, category || 'General', quantity || 0, price || 0.00, min_stock || 10]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Product Added', `Added product: ${name}`]
    );

    res.status(201).json({ success: true, message: 'Product added successfully.', product: result.rows[0] });
  } catch (err) {
    console.error('Add product error:', err);
    res.status(500).json({ success: false, message: 'Failed to add product.' });
  }
};

// PUT /api/stock/:id - Update product
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, category, quantity, min_stock } = req.body;

  try {
    const existing = await pool.query('SELECT * FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const result = await pool.query(
      `UPDATE products SET
        name = COALESCE($1, name),
        category = COALESCE($2, category),
        quantity = COALESCE($3, quantity),
        min_stock = COALESCE($4, min_stock),
        updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [name, category, quantity, min_stock, id]
    );

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Stock Updated', `Updated stock for product ID ${id}`]
    );

    res.json({ success: true, message: 'Product updated successfully.', product: result.rows[0] });
  } catch (err) {
    console.error('Update product error:', err);
    res.status(500).json({ success: false, message: 'Failed to update product.' });
  }
};

// DELETE /api/stock/:id - Delete product
const deleteProduct = async (req, res) => {
  const { id } = req.params;
  try {
    const existing = await pool.query('SELECT name FROM products WHERE id = $1', [id]);
    if (existing.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    await pool.query('DELETE FROM products WHERE id = $1', [id]);

    await pool.query(
      'INSERT INTO reports (user_id, activity, details) VALUES ($1, $2, $3)',
      [req.user.id, 'Product Deleted', `Deleted product: ${existing.rows[0].name}`]
    );

    res.json({ success: true, message: 'Product deleted successfully.' });
  } catch (err) {
    console.error('Delete product error:', err);
    res.status(500).json({ success: false, message: 'Failed to delete product.' });
  }
};

// GET /api/stock/stats - Dashboard summary
const getStockStats = async (req, res) => {
  try {
    const stats = await pool.query(`
      SELECT
        COUNT(*) AS total_products,
        SUM(quantity) AS total_quantity,
        COUNT(CASE WHEN quantity <= min_stock THEN 1 END) AS low_stock_count,
        SUM(quantity * price) AS total_value
      FROM products
    `);
    res.json({ success: true, stats: stats.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch stats.' });
  }
};

module.exports = { getAllProducts, getProductById, addProduct, updateProduct, deleteProduct, getStockStats };
