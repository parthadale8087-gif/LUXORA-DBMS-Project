import { Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getWishlist(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  try {
    let customerProfileId = req.user.profileId;
    if (!customerProfileId) {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM customer_profiles WHERE user_id = ?',
        [req.user.id]
      );
      if (profiles.length === 0) {
        res.status(404).json({ success: false, message: 'Customer profile not found.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        wi.id AS wishlist_item_id,
        wi.added_at,
        w.id AS watch_id,
        w.model_name,
        w.reference_number,
        w.price,
        w.primary_image_url,
        w.case_material,
        w.dial_color,
        b.name AS brand_name,
        c.name AS category_name,
        COALESCE(SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END), 0) AS available_units
       FROM wishlist_items wi
       INNER JOIN wishlists wl ON wi.wishlist_id = wl.id
       INNER JOIN watches w ON wi.watch_id = w.id
       INNER JOIN brands b ON w.brand_id = b.id
       INNER JOIN watch_categories c ON w.category_id = c.id
       LEFT JOIN inventory inv ON w.id = inv.watch_id
       WHERE wl.customer_id = ?
       GROUP BY wi.id, wi.added_at, w.id, w.model_name, w.reference_number, w.price, w.primary_image_url, w.case_material, w.dial_color, b.name, c.name
       ORDER BY wi.added_at DESC`,
      [customerProfileId]
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      items: rows,
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve wishlist.' });
  }
}

export async function addToWishlist(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { watchId } = req.body;

  try {
    let customerProfileId = req.user.profileId;
    if (!customerProfileId) {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM customer_profiles WHERE user_id = ?',
        [req.user.id]
      );
      if (profiles.length === 0) {
        res.status(404).json({ success: false, message: 'Customer profile not found.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    // Ensure wishlist exists for this customer
    let [wishlists] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM wishlists WHERE customer_id = ?',
      [customerProfileId]
    );

    let wishlistId: number;
    if (wishlists.length === 0) {
      const [res] = await pool.query<any>(
        'INSERT INTO wishlists (customer_id) VALUES (?)',
        [customerProfileId]
      );
      wishlistId = res.insertId;
    } else {
      wishlistId = wishlists[0].id;
    }

    // Add item (ignore if duplicate)
    await pool.query(
      `INSERT INTO wishlist_items (wishlist_id, watch_id) 
       VALUES (?, ?) 
       ON DUPLICATE KEY UPDATE added_at = CURRENT_TIMESTAMP`,
      [wishlistId, watchId]
    );

    res.status(200).json({
      success: true,
      message: 'Watch added to personal curated wishlist.',
    });
  } catch (error) {
    console.error('Error adding to wishlist:', error);
    res.status(500).json({ success: false, message: 'Failed to update wishlist.' });
  }
}

export async function removeFromWishlist(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { id } = req.params; // watchId or wishlist_item_id

  try {
    let customerProfileId = req.user.profileId;
    if (!customerProfileId) {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM customer_profiles WHERE user_id = ?',
        [req.user.id]
      );
      if (profiles.length === 0) {
        res.status(404).json({ success: false, message: 'Customer profile not found.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    await pool.query(
      `DELETE wi FROM wishlist_items wi
       INNER JOIN wishlists wl ON wi.wishlist_id = wl.id
       WHERE wl.customer_id = ? AND (wi.watch_id = ? OR wi.id = ?)`,
      [customerProfileId, id, id]
    );

    res.status(200).json({
      success: true,
      message: 'Watch removed from wishlist.',
    });
  } catch (error) {
    console.error('Error removing from wishlist:', error);
    res.status(500).json({ success: false, message: 'Failed to remove from wishlist.' });
  }
}
