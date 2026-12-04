import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function createAppointment(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { boutiqueId, appointmentDate, appointmentTime, durationMinutes = 60, guestCount = 1, notes } = req.body;

  try {
    // Get customer profile id
    let customerProfileId = req.user.profileId;
    if (!customerProfileId) {
      const [profiles] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM customer_profiles WHERE user_id = ?',
        [req.user.id]
      );
      if (profiles.length === 0) {
        res.status(404).json({ success: false, message: 'Customer profile required to schedule visit.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    // Check for boutique time slot conflict
    const [overlap] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM appointments 
       WHERE boutique_id = ? 
         AND appointment_date = ? 
         AND appointment_time = ? 
         AND status IN ('scheduled', 'confirmed')`,
      [boutiqueId, appointmentDate, appointmentTime]
    );

    if (overlap.length >= 3) {
      // Allow up to 3 simultaneous appointments in a luxury boutique salon, otherwise conflict
      res.status(409).json({
        success: false,
        message: 'This boutique time slot is fully booked. Please select an alternate time.',
      });
      return;
    }

    // Generate unique reference APT-YYYY-XXXXX
    const currentYear = new Date().getFullYear();
    const [maxSeq] = await pool.query<RowDataPacket[]>(
      'SELECT COALESCE(MAX(id), 0) + 1 AS next_seq FROM appointments'
    );
    const appointmentReference = `APT-${currentYear}-${String(maxSeq[0].next_seq).padStart(5, '0')}`;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO appointments (
        appointment_reference, customer_id, boutique_id, appointment_date,
        appointment_time, duration_minutes, status, guest_count, notes
      ) VALUES (?, ?, ?, ?, ?, ?, 'scheduled', ?, ?)`,
      [
        appointmentReference,
        customerProfileId,
        boutiqueId,
        appointmentDate,
        appointmentTime,
        durationMinutes,
        guestCount,
        notes || null,
      ]
    );

    res.status(201).json({
      success: true,
      message: 'Boutique appointment scheduled successfully.',
      appointment: {
        id: result.insertId,
        appointmentReference,
        status: 'scheduled',
      },
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ success: false, message: 'Failed to schedule boutique appointment.' });
  }
}

export async function getAppointments(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { status, boutiqueId, date } = req.query;

  try {
    let query = `
      SELECT 
        apt.*,
        cp.full_name AS customer_name,
        cp.phone AS customer_phone,
        u.email AS customer_email,
        bt.name AS boutique_name,
        bt.city AS boutique_city,
        bt.address AS boutique_address,
        st.full_name AS staff_name
      FROM appointments apt
      INNER JOIN customer_profiles cp ON apt.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      INNER JOIN boutiques bt ON apt.boutique_id = bt.id
      LEFT JOIN staff st ON apt.staff_id = st.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (req.user.role === 'customer') {
      whereClauses.push('cp.user_id = ?');
      params.push(req.user.id);
    } else if (req.user.role === 'staff' && req.user.staffId) {
      whereClauses.push('(apt.staff_id = ? OR apt.boutique_id = ?)');
      params.push(req.user.staffId, req.user.boutiqueId || 0);
    }

    if (status) {
      whereClauses.push('apt.status = ?');
      params.push(status);
    }

    if (boutiqueId) {
      whereClauses.push('apt.boutique_id = ?');
      params.push(Number(boutiqueId));
    }

    if (date) {
      whereClauses.push('apt.appointment_date = ?');
      params.push(date);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY apt.appointment_date DESC, apt.appointment_time ASC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      appointments: rows,
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve appointments.' });
  }
}

export async function updateAppointment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { status, staffId, appointmentDate, appointmentTime, notes } = req.body;

  try {
    // If assigning staff, check for overlapping appointment for that staff
    if (staffId && appointmentDate && appointmentTime) {
      const [overlap] = await pool.query<RowDataPacket[]>(
        `SELECT id FROM appointments 
         WHERE staff_id = ? 
           AND appointment_date = ? 
           AND appointment_time = ? 
           AND status IN ('scheduled', 'confirmed')
           AND id != ?`,
        [staffId, appointmentDate, appointmentTime, id]
      );

      if (overlap.length > 0) {
        res.status(409).json({
          success: false,
          message: 'Selected staff member is already assigned to another appointment at this time slot.',
        });
        return;
      }
    }

    await pool.query(
      `UPDATE appointments SET
        status = COALESCE(?, status),
        staff_id = COALESCE(?, staff_id),
        appointment_date = COALESCE(?, appointment_date),
        appointment_time = COALESCE(?, appointment_time),
        notes = COALESCE(?, notes)
       WHERE id = ?`,
      [status, staffId, appointmentDate, appointmentTime, notes, id]
    );

    res.status(200).json({
      success: true,
      message: 'Appointment updated successfully.',
    });
  } catch (error) {
    console.error('Error updating appointment:', error);
    res.status(500).json({ success: false, message: 'Failed to update appointment.' });
  }
}

export async function deleteAppointment(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    await pool.query("UPDATE appointments SET status = 'cancelled' WHERE id = ?", [id]);
    res.status(200).json({ success: true, message: 'Appointment cancelled successfully.' });
  } catch (error) {
    console.error('Error cancelling appointment:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel appointment.' });
  }
}
