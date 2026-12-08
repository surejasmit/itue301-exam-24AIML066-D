const { query } = require('../config/db');

const SELECT_COLUMNS = `
  id,
  title,
  description,
  category,
  status,
  created_at,
  updated_at
`;

/**
 * Retrieve all items with optional search, category, and status filters.
 */
async function findAll({ search = '', category = '', status = '' } = {}) {
  const conditions = [];
  const params = [];

  if (search) {
    params.push(`%${search}%`);
    conditions.push(`(title ILIKE $${params.length} OR description ILIKE $${params.length})`);
  }

  if (category) {
    params.push(category);
    conditions.push(`LOWER(category) = LOWER($${params.length})`);
  }

  if (status) {
    params.push(status);
    conditions.push(`LOWER(status) = LOWER($${params.length})`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const sql = `
    SELECT ${SELECT_COLUMNS}
    FROM items
    ${whereClause}
    ORDER BY created_at DESC, id DESC
  `;

  const result = await query(sql, params);
  return result.rows;
}

/**
 * Retrieve a single item by primary key ID.
 */
async function findById(id) {
  const sql = `
    SELECT ${SELECT_COLUMNS}
    FROM items
    WHERE id = $1
  `;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

/**
 * Insert a new item record and return the created row.
 */
async function create({ title, description, category, status }) {
  const sql = `
    INSERT INTO items (title, description, category, status)
    VALUES ($1, $2, $3, $4)
    RETURNING ${SELECT_COLUMNS}
  `;
  const result = await query(sql, [title, description, category, status]);
  return result.rows[0];
}

/**
 * Update an existing item record by ID and return the updated row.
 */
async function updateById(id, { title, description, category, status }) {
  const sql = `
    UPDATE items
    SET
      title = $1,
      description = $2,
      category = $3,
      status = $4,
      updated_at = NOW()
    WHERE id = $5
    RETURNING ${SELECT_COLUMNS}
  `;
  const result = await query(sql, [title, description, category, status, id]);
  return result.rows[0] || null;
}

/**
 * Delete an item record by ID and return the removed row.
 */
async function deleteById(id) {
  const sql = `
    DELETE FROM items
    WHERE id = $1
    RETURNING ${SELECT_COLUMNS}
  `;
  const result = await query(sql, [id]);
  return result.rows[0] || null;
}

module.exports = {
  findAll,
  findById,
  create,
  updateById,
  deleteById,
};
