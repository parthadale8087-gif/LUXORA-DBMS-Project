import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getCertificates(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { watchId, inventoryId, search } = req.query;

  try {
    let query = `
      SELECT 
        cert.*,
        w.model_name,
        w.reference_number,
        b.name AS brand_name,
        inv.serial_number,
        inv.inventory_code,
        bt.name AS boutique_name
      FROM watch_certificates cert
      INNER JOIN watches w ON cert.watch_id = w.id
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN inventory inv ON cert.inventory_id = inv.id
      INNER JOIN boutiques bt ON inv.boutique_id = bt.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (watchId) {
      whereClauses.push('cert.watch_id = ?');
      params.push(Number(watchId));
    }

    if (inventoryId) {
      whereClauses.push('cert.inventory_id = ?');
      params.push(Number(inventoryId));
    }

    if (search) {
      whereClauses.push(`(
        cert.certificate_number LIKE ? OR 
        inv.serial_number LIKE ? OR 
        w.model_name LIKE ?
      )`);
      const term = `%${search}%`;
      params.push(term, term, term);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY cert.issue_date DESC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      certificates: rows,
    });
  } catch (error) {
    console.error('Error fetching certificates:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve certificates.' });
  }
}

export async function createCertificate(req: AuthenticatedRequest, res: Response): Promise<void> {
  const {
    watchId,
    inventoryId,
    certificateNumber,
    certificateType,
    issueDate,
    expiryDate,
    issuedBy,
    digitalCertificateUrl,
  } = req.body;

  try {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO watch_certificates (
        watch_id, inventory_id, certificate_number, certificate_type,
        issue_date, expiry_date, issued_by, digital_certificate_url
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        watchId,
        inventoryId,
        certificateNumber.trim(),
        certificateType,
        issueDate,
        expiryDate || null,
        issuedBy.trim(),
        digitalCertificateUrl || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Authenticity certificate issued and recorded.',
      certificateId: result.insertId,
    });
  } catch (error: any) {
    if (error.code === 'ER_DUP_ENTRY') {
      res.status(409).json({ success: false, message: 'Certificate number already exists.' });
      return;
    }
    console.error('Error issuing certificate:', error);
    res.status(500).json({ success: false, message: 'Failed to record certificate.' });
  }
}
