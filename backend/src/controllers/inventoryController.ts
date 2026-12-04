import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getInventory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { boutiqueId, status, brandId, watchId, search } = req.query;

  try {
    let query = `
      SELECT 
        inv.id,
        inv.watch_id,
        inv.boutique_id,
        inv.serial_number,
        inv.inventory_code,
        inv.status,
        inv.condition_grade,
        inv.purchase_price,
        inv.acquisition_date,
        inv.notes,
        inv.created_at,
        inv.updated_at,
        w.model_name,
        w.reference_number,
        w.price AS retail_price,
        w.primary_image_url,
        b.name AS brand_name,
        c.name AS category_name,
        bt.name AS boutique_name,
        bt.city AS boutique_city
      FROM inventory inv
      INNER JOIN watches w ON inv.watch_id = w.id
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN watch_categories c ON w.category_id = c.id
      INNER JOIN boutiques bt ON inv.boutique_id = bt.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (boutiqueId) {
      whereClauses.push('inv.boutique_id = ?');
      params.push(Number(boutiqueId));
    }

    if (status) {
      whereClauses.push('inv.status = ?');
      params.push(status);
    }

    if (brandId) {
      whereClauses.push('w.brand_id = ?');
      params.push(Number(brandId));
    }

    if (watchId) {
      whereClauses.push('inv.watch_id = ?');
      params.push(Number(watchId));
    }

    if (search) {
      whereClauses.push(`(
        inv.serial_number LIKE ? OR 
        inv.inventory_code LIKE ? OR 
        w.model_name LIKE ? OR 
        w.reference_number LIKE ?
      )`);
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY inv.id DESC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      inventory: rows,
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve inventory.' });
  }
}

export async function addInventory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const {
    watchId,
    boutiqueId,
    serialNumber,
    inventoryCode,
    status = 'available',
    conditionGrade = 'Brand New',
    purchasePrice,
    acquisitionDate,
    notes,
  } = req.body;

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO inventory (
        watch_id, boutique_id, serial_number, inventory_code, status,
        condition_grade, purchase_price, acquisition_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        watchId,
        boutiqueId,
        serialNumber.trim(),
        inventoryCode ? inventoryCode.trim() : `INV-${Date.now().toString().slice(-6)}`,
        status,
        conditionGrade,
        purchasePrice || 0.0,
        acquisitionDate || new Date().toISOString().split('T')[0],
        notes || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Physical inventory unit registered successfully.',
      inventoryId: result.insertId,
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({
        success: false,
        message: 'Serial number or inventory code already exists.',
      });
      return;
    }
    console.error('Error creating inventory item:', error);
    res.status(500).json({ success: false, message: 'Failed to register inventory item.' });
  }
}

export async function updateInventory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { boutiqueId, status, conditionGrade, purchasePrice, notes } = req.body;

  try {
    await pool.query(
      `UPDATE inventory SET
        boutique_id = COALESCE(?, boutique_id),
        status = COALESCE(?, status),
        condition_grade = COALESCE(?, condition_grade),
        purchase_price = COALESCE(?, purchase_price),
        notes = COALESCE(?, notes)
       WHERE id = ?`,
      [boutiqueId, status, conditionGrade, purchasePrice, notes, id]
    );

    res.status(200).json({
      success: true,
      message: 'Physical inventory unit updated successfully.',
    });
  } catch (error) {
    console.error('Error updating inventory item:', error);
    res.status(500).json({ success: false, message: 'Failed to update inventory unit.' });
  }
}

export async function getInventorySummary(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { boutiqueId } = req.query;

  try {
    let query = 'SELECT * FROM inventory_summary_view';
    const params: any[] = [];

    if (boutiqueId) {
      query += ' WHERE boutique_id = ?';
      params.push(Number(boutiqueId));
    }

    query += ' ORDER BY brand_name ASC, model_name ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    // Also get overall counts
    const [aggregate] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(id) AS total_physical_units,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS total_available,
        SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS total_reserved,
        SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS total_sold,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS total_maintenance
       FROM inventory`
    );

    res.status(200).json({
      success: true,
      totals: aggregate[0],
      items: rows,
    });
  } catch (error) {
    console.error('Error fetching inventory summary:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve inventory summary.' });
  }
}

export async function getInventoryTransactions(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { inventoryId, watchId, limit = '100' } = req.query;

  try {
    let query = `
      SELECT 
        it.*,
        inv.serial_number,
        inv.inventory_code,
        w.model_name,
        w.reference_number,
        bt.name AS boutique_name,
        bt.city AS boutique_city
      FROM inventory_transactions it
      INNER JOIN inventory inv ON it.inventory_id = inv.id
      INNER JOIN watches w ON it.watch_id = w.id
      INNER JOIN boutiques bt ON it.boutique_id = bt.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (inventoryId) {
      whereClauses.push('it.inventory_id = ?');
      params.push(Number(inventoryId));
    }

    if (watchId) {
      whereClauses.push('it.watch_id = ?');
      params.push(Number(watchId));
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ` ORDER BY it.created_at DESC LIMIT ${Number(limit)}`;

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      transactions: rows,
    });
  } catch (error) {
    console.error('Error fetching inventory movements:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve inventory movements.' });
  }
}
