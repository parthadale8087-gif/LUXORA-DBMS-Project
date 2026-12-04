import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getCategories(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        c.*,
        COUNT(w.id) AS watch_count
       FROM watch_categories c
       LEFT JOIN watches w ON c.id = w.category_id AND w.status = 'active'
       GROUP BY c.id
       ORDER BY c.name ASC`
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      categories: rows,
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve categories.' });
  }
}

export async function getCategoryById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  try {
    const [categories] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM watch_categories WHERE id = ? OR slug = ?',
      [id, id]
    );

    if (categories.length === 0) {
      res.status(404).json({ success: false, message: 'Category not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      category: categories[0],
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve category.' });
  }
}

export async function createCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, description, imageUrl } = req.body;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  try {
    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO watch_categories (name, slug, description, image_url, is_active) VALUES (?, ?, ?, ?, 1)',
      [name.trim(), slug, description.trim(), imageUrl || null]
    );

    res.status(201).json({
      success: true,
      message: 'Watch category created successfully.',
      categoryId: result.insertId,
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ success: false, message: 'Category name or slug already exists.' });
      return;
    }
    console.error('Error creating category:', error);
    res.status(500).json({ success: false, message: 'Failed to create category.' });
  }
}

export async function updateCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { name, description, imageUrl, isActive } = req.body;

  try {
    await pool.query(
      `UPDATE watch_categories SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        image_url = COALESCE(?, image_url),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [
        name,
        description,
        imageUrl,
        isActive !== undefined ? (isActive ? 1 : 0) : null,
        id,
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Category updated successfully.',
    });
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ success: false, message: 'Failed to update category.' });
  }
}

export async function deleteCategory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [watches] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM watches WHERE category_id = ? LIMIT 1',
      [id]
    );

    if (watches.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete category: active watches exist in this category. Reassign them first.',
      });
      return;
    }

    await pool.query('DELETE FROM watch_categories WHERE id = ?', [id]);
    res.status(200).json({ success: true, message: 'Category deleted successfully.' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ success: false, message: 'Failed to delete category.' });
  }
}
