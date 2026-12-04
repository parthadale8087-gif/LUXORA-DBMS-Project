import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getBrands(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        b.*,
        COUNT(DISTINCT w.id) AS watch_count,
        COALESCE(SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END), 0) AS available_units
       FROM brands b
       LEFT JOIN watches w ON b.id = w.brand_id AND w.status = 'active'
       LEFT JOIN inventory inv ON w.id = inv.watch_id
       GROUP BY b.id
       ORDER BY b.name ASC`
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      brands: rows,
    });
  } catch (error) {
    console.error('Error fetching brands:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve brands.' });
  }
}

export async function getBrandById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  try {
    const [brands] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM brands WHERE id = ? OR slug = ?',
      [id, id]
    );

    if (brands.length === 0) {
      res.status(404).json({ success: false, message: 'Brand not found.' });
      return;
    }

    const brand = brands[0];

    const [watches] = await pool.query<RowDataPacket[]>(
      `SELECT w.*, c.name AS category_name,
              COALESCE(SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END), 0) AS available_units
       FROM watches w
       INNER JOIN watch_categories c ON w.category_id = c.id
       LEFT JOIN inventory inv ON w.id = inv.watch_id
       WHERE w.brand_id = ? AND w.status = 'active'
       GROUP BY w.id`,
      [brand.id]
    );

    res.status(200).json({
      success: true,
      brand: {
        ...brand,
        watches,
      },
    });
  } catch (error) {
    console.error('Error fetching brand:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve brand details.' });
  }
}

export async function createBrand(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { name, logoUrl, bannerUrl, countryOfOrigin, foundedYear, description, websiteUrl } = req.body;

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO brands (name, slug, logo_url, banner_url, country_of_origin, founded_year, description, website_url, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [
        name.trim(),
        slug,
        logoUrl.trim(),
        bannerUrl || null,
        countryOfOrigin || 'Switzerland',
        foundedYear || 1900,
        description.trim(),
        websiteUrl || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Luxury brand created successfully.',
      brandId: result.insertId,
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ success: false, message: 'Brand name or slug already exists.' });
      return;
    }
    console.error('Error creating brand:', error);
    res.status(500).json({ success: false, message: 'Failed to create brand.' });
  }
}

export async function updateBrand(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { name, logoUrl, bannerUrl, countryOfOrigin, foundedYear, description, websiteUrl, isActive } = req.body;

  try {
    await pool.query(
      `UPDATE brands SET
        name = COALESCE(?, name),
        logo_url = COALESCE(?, logo_url),
        banner_url = COALESCE(?, banner_url),
        country_of_origin = COALESCE(?, country_of_origin),
        founded_year = COALESCE(?, founded_year),
        description = COALESCE(?, description),
        website_url = COALESCE(?, website_url),
        is_active = COALESCE(?, is_active)
      WHERE id = ?`,
      [
        name,
        logoUrl,
        bannerUrl,
        countryOfOrigin,
        foundedYear,
        description,
        websiteUrl,
        isActive !== undefined ? (isActive ? 1 : 0) : null,
        id,
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Brand updated successfully.',
    });
  } catch (error) {
    console.error('Error updating brand:', error);
    res.status(500).json({ success: false, message: 'Failed to update brand.' });
  }
}

export async function deleteBrand(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [watches] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM watches WHERE brand_id = ? LIMIT 1',
      [id]
    );

    if (watches.length > 0) {
      res.status(400).json({
        success: false,
        message: 'Cannot delete brand: active watches exist in the catalog for this brand. Deactivate the brand instead.',
      });
      return;
    }

    await pool.query('DELETE FROM brands WHERE id = ?', [id]);
    res.status(200).json({ success: true, message: 'Brand deleted successfully.' });
  } catch (error) {
    console.error('Error deleting brand:', error);
    res.status(500).json({ success: false, message: 'Failed to delete brand.' });
  }
}
