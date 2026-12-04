import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getBoutiques(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        bt.*,
        COUNT(DISTINCT inv.id) AS total_inventory_units,
        COUNT(DISTINCT st.id) AS staff_count
       FROM boutiques bt
       LEFT JOIN inventory inv ON bt.id = inv.boutique_id AND inv.status = 'available'
       LEFT JOIN staff st ON bt.id = st.boutique_id AND st.is_active = 1
       WHERE bt.is_active = 1
       GROUP BY bt.id
       ORDER BY bt.id ASC`
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      boutiques: rows,
    });
  } catch (error) {
    console.error('Error fetching boutiques:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve boutiques.' });
  }
}

export async function getBoutiqueById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  try {
    const [boutiques] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM boutiques WHERE id = ?',
      [id]
    );

    if (boutiques.length === 0) {
      res.status(404).json({ success: false, message: 'Boutique not found.' });
      return;
    }

    const [staff] = await pool.query<RowDataPacket[]>(
      'SELECT id, full_name, designation, phone FROM staff WHERE boutique_id = ? AND is_active = 1',
      [id]
    );

    res.status(200).json({
      success: true,
      boutique: {
        ...boutiques[0],
        staff,
      },
    });
  } catch (error) {
    console.error('Error fetching boutique:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve boutique.' });
  }
}
