import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';
import { hashPassword } from '../utils/hash';

export async function getStaffList(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        st.id,
        st.user_id,
        st.full_name,
        st.employee_code,
        st.phone,
        st.designation,
        st.is_active,
        st.created_at,
        u.email,
        bt.id AS boutique_id,
        bt.name AS boutique_name,
        bt.city AS boutique_city,
        COUNT(DISTINCT bk.id) AS assigned_bookings_count,
        COUNT(DISTINCT apt.id) AS assigned_appointments_count
       FROM staff st
       INNER JOIN users u ON st.user_id = u.id
       INNER JOIN boutiques bt ON st.boutique_id = bt.id
       LEFT JOIN bookings bk ON st.id = bk.assigned_staff_id AND bk.status IN ('pending', 'confirmed')
       LEFT JOIN appointments apt ON st.id = apt.staff_id AND apt.status IN ('scheduled', 'confirmed')
       GROUP BY st.id, st.user_id, st.full_name, st.employee_code, st.phone, st.designation, st.is_active, st.created_at, u.email, bt.id, bt.name, bt.city
       ORDER BY bt.id ASC, st.full_name ASC`
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      staff: rows,
    });
  } catch (error) {
    console.error('Error fetching staff list:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve staff list.' });
  }
}

export async function createStaffMember(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { fullName, email, password, phone, boutiqueId, designation, employeeCode } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query<RowDataPacket[]>(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (existing.length > 0) {
      await connection.rollback();
      res.status(409).json({ success: false, message: 'User with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(password || 'Luxora2026!');
    const [userResult] = await connection.query<ResultSetHeader>(
      'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, 1)',
      [email.toLowerCase().trim(), passwordHash, 'staff']
    );

    const userId = userResult.insertId;
    const finalCode = employeeCode || `STF-${Date.now().toString().slice(-5)}`;

    const [staffResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO staff (user_id, full_name, employee_code, phone, boutique_id, designation, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1)`,
      [userId, fullName.trim(), finalCode, phone.trim(), boutiqueId, designation || 'Horological Specialist']
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Staff member added successfully.',
      staffId: staffResult.insertId,
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating staff member:', error);
    res.status(500).json({ success: false, message: 'Failed to add staff member.' });
  } finally {
    connection.release();
  }
}

export async function getAssignedBookings(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || (req.user.role !== 'staff' && req.user.role !== 'admin')) {
    res.status(403).json({ success: false, message: 'Restricted to staff members.' });
    return;
  }

  const staffId = req.user.staffId;

  try {
    let query = `
      SELECT 
        bk.*,
        cp.full_name AS customer_name, cp.phone AS customer_phone, u.email AS customer_email,
        w.model_name, w.reference_number, w.price, w.primary_image_url,
        b.name AS brand_name,
        bt.name AS boutique_name,
        inv.serial_number, inv.inventory_code, inv.status AS inventory_status
      FROM bookings bk
      INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      INNER JOIN watches w ON bk.watch_id = w.id
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN boutiques bt ON bk.boutique_id = bt.id
      LEFT JOIN inventory inv ON bk.inventory_id = inv.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (req.user.role === 'staff' && staffId) {
      whereClauses.push('(bk.assigned_staff_id = ? OR bk.boutique_id = ?)');
      params.push(staffId, req.user.boutiqueId || 0);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY bk.booking_date ASC, bk.preferred_time ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      bookings: rows,
    });
  } catch (error) {
    console.error('Error fetching assigned bookings:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve assigned bookings.' });
  }
}

export async function getAssignedAppointments(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || (req.user.role !== 'staff' && req.user.role !== 'admin')) {
    res.status(403).json({ success: false, message: 'Restricted to staff members.' });
    return;
  }

  const staffId = req.user.staffId;

  try {
    let query = `
      SELECT 
        apt.*,
        cp.full_name AS customer_name, cp.phone AS customer_phone, u.email AS customer_email,
        bt.name AS boutique_name, bt.city AS boutique_city
      FROM appointments apt
      INNER JOIN customer_profiles cp ON apt.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      INNER JOIN boutiques bt ON apt.boutique_id = bt.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (req.user.role === 'staff' && staffId) {
      whereClauses.push('(apt.staff_id = ? OR apt.boutique_id = ?)');
      params.push(staffId, req.user.boutiqueId || 0);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY apt.appointment_date ASC, apt.appointment_time ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      appointments: rows,
    });
  } catch (error) {
    console.error('Error fetching assigned appointments:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve assigned appointments.' });
  }
}

export async function performHandover(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { bookingId, inventoryId, notes } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Verify booking
    const [bookings] = await connection.query<RowDataPacket[]>(
      'SELECT * FROM bookings WHERE id = ? FOR UPDATE',
      [bookingId]
    );

    if (bookings.length === 0) {
      await connection.rollback();
      res.status(404).json({ success: false, message: 'Booking record not found.' });
      return;
    }

    const booking = bookings[0];
    const targetInvId = inventoryId || booking.inventory_id;

    if (!targetInvId) {
      await connection.rollback();
      res.status(400).json({ success: false, message: 'No physical watch unit attached to this handover.' });
      return;
    }

    // 2. Mark booking completed
    await connection.query(
      "UPDATE bookings SET status = 'completed' WHERE id = ?",
      [bookingId]
    );

    // 3. Mark inventory unit sold or handed over
    await connection.query(
      "UPDATE inventory SET status = 'sold', notes = CONCAT(COALESCE(notes, ''), ' Handed over via booking ref ', ?) WHERE id = ?",
      [booking.booking_reference, targetInvId]
    );

    // 4. Log transaction
    await connection.query(
      `INSERT INTO inventory_transactions (
        inventory_id, watch_id, boutique_id, transaction_type, reference_type, reference_id, notes
      ) VALUES (?, ?, ?, 'sold', 'booking', ?, ?)`,
      [
        targetInvId,
        booking.watch_id,
        booking.boutique_id,
        bookingId,
        notes || 'Client in-store handover fulfilled by staff.',
      ]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: 'Luxury watch handover completed successfully. Inventory unit transitioned to SOLD.',
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error performing handover:', error);
    res.status(500).json({ success: false, message: 'Failed to complete watch handover.' });
  } finally {
    connection.release();
  }
}
