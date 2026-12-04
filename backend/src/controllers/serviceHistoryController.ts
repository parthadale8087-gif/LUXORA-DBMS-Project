import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getServiceHistory(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { inventoryId, serialNumber } = req.query;

  try {
    let query = `
      SELECT 
        sh.*,
        inv.serial_number,
        inv.inventory_code,
        w.model_name,
        w.reference_number,
        b.name AS brand_name,
        bt.name AS boutique_name
      FROM watch_service_history sh
      INNER JOIN inventory inv ON sh.inventory_id = inv.id
      INNER JOIN watches w ON inv.watch_id = w.id
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN boutiques bt ON inv.boutique_id = bt.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (inventoryId) {
      whereClauses.push('sh.inventory_id = ?');
      params.push(Number(inventoryId));
    }

    if (serialNumber) {
      whereClauses.push('inv.serial_number = ?');
      params.push(serialNumber);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY sh.service_date DESC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      serviceHistory: rows,
    });
  } catch (error) {
    console.error('Error fetching service history:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve service history.' });
  }
}

export async function createServiceRecord(req: AuthenticatedRequest, res: Response): Promise<void> {
  const {
    inventoryId,
    serviceDate,
    serviceType,
    performedBy,
    cost,
    description,
    nextRecommendedServiceDate,
  } = req.body;

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO watch_service_history (
        inventory_id, service_date, service_type, performed_by,
        cost, description, next_recommended_service_date
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        inventoryId,
        serviceDate,
        serviceType,
        performedBy.trim(),
        cost || 0.0,
        description.trim(),
        nextRecommendedServiceDate || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Watch service log created successfully.',
      serviceId: result.insertId,
    });
  } catch (error) {
    console.error('Error recording service log:', error);
    res.status(500).json({ success: false, message: 'Failed to record service history.' });
  }
}
