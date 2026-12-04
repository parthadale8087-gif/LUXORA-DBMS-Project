import { Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getCustomers(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { search, city } = req.query;

  try {
    let query = `
      SELECT 
        cp.id,
        cp.user_id,
        cp.full_name,
        cp.phone,
        cp.address,
        cp.city,
        cp.state,
        cp.pin_code,
        cp.avatar_url,
        cp.created_at,
        u.email,
        u.is_active,
        bt.name AS preferred_boutique_name,
        COUNT(DISTINCT bk.id) AS total_bookings,
        COUNT(DISTINCT o.id) AS total_orders,
        COALESCE(SUM(o.total_amount), 0) AS total_spend
      FROM customer_profiles cp
      INNER JOIN users u ON cp.user_id = u.id
      LEFT JOIN boutiques bt ON cp.preferred_boutique_id = bt.id
      LEFT JOIN bookings bk ON cp.id = bk.customer_id
      LEFT JOIN orders o ON cp.id = o.customer_id AND o.status = 'completed'
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (search) {
      whereClauses.push('(cp.full_name LIKE ? OR u.email LIKE ? OR cp.phone LIKE ?)');
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (city) {
      whereClauses.push('cp.city = ?');
      params.push(city);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += `
      GROUP BY 
        cp.id, cp.user_id, cp.full_name, cp.phone, cp.address,
        cp.city, cp.state, cp.pin_code, cp.avatar_url, cp.created_at,
        u.email, u.is_active, bt.name
      ORDER BY cp.created_at DESC
    `;

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      customers: rows,
    });
  } catch (error) {
    console.error('Error fetching customers:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve customers.' });
  }
}

export async function getCustomerById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [customers] = await pool.query<RowDataPacket[]>(
      `SELECT 
        cp.*,
        u.email,
        u.is_active,
        bt.name AS preferred_boutique_name
       FROM customer_profiles cp
       INNER JOIN users u ON cp.user_id = u.id
       LEFT JOIN boutiques bt ON cp.preferred_boutique_id = bt.id
       WHERE cp.id = ? OR cp.user_id = ?`,
      [id, id]
    );

    if (customers.length === 0) {
      res.status(404).json({ success: false, message: 'Customer not found.' });
      return;
    }

    const customer = customers[0];

    // Fetch booking history
    const [bookings] = await pool.query<RowDataPacket[]>(
      `SELECT bk.*, w.model_name, w.reference_number, w.price, w.primary_image_url,
              b.name AS brand_name, bt.name AS boutique_name
       FROM bookings bk
       INNER JOIN watches w ON bk.watch_id = w.id
       INNER JOIN brands b ON w.brand_id = b.id
       INNER JOIN boutiques bt ON bk.boutique_id = bt.id
       WHERE bk.customer_id = ?
       ORDER BY bk.created_at DESC`,
      [customer.id]
    );

    // Fetch purchase/order history
    const [orders] = await pool.query<RowDataPacket[]>(
      `SELECT o.*, bt.name AS boutique_name
       FROM orders o
       INNER JOIN boutiques bt ON o.boutique_id = bt.id
       WHERE o.customer_id = ?
       ORDER BY o.created_at DESC`,
      [customer.id]
    );

    // Fetch payment records
    const [payments] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM payments WHERE customer_id = ? ORDER BY payment_date DESC`,
      [customer.id]
    );

    res.status(200).json({
      success: true,
      customer: {
        ...customer,
        bookings,
        orders,
        payments,
      },
    });
  } catch (error) {
    console.error('Error fetching customer details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve customer details.' });
  }
}

export async function updateCustomerStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { isActive } = req.body;

  try {
    // Look up user_id for customer profile
    const [profiles] = await pool.query<RowDataPacket[]>(
      'SELECT user_id FROM customer_profiles WHERE id = ?',
      [id]
    );

    if (profiles.length === 0) {
      res.status(404).json({ success: false, message: 'Customer profile not found.' });
      return;
    }

    await pool.query('UPDATE users SET is_active = ? WHERE id = ?', [
      isActive ? 1 : 0,
      profiles[0].user_id,
    ]);

    res.status(200).json({
      success: true,
      message: `Customer account ${isActive ? 'activated' : 'deactivated'} successfully.`,
    });
  } catch (error) {
    console.error('Error updating customer status:', error);
    res.status(500).json({ success: false, message: 'Failed to update customer status.' });
  }
}
