import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function createBooking(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user || req.user.role !== 'customer') {
    res.status(403).json({
      success: false,
      message: 'Only registered customers can create watch reservations.',
    });
    return;
  }

  const { watchId, boutiqueId, bookingDate, preferredTime, bookingType = 'reservation', specialInstructions } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Get customer profile ID
    const [profiles] = await connection.query<RowDataPacket[]>(
      'SELECT id, full_name FROM customer_profiles WHERE user_id = ?',
      [req.user.id]
    );

    if (profiles.length === 0) {
      await connection.rollback();
      res.status(404).json({ success: false, message: 'Customer profile not found.' });
      return;
    }
    const customerProfileId = profiles[0].id;

    // 2. Check if watch exists and is active
    const [watches] = await connection.query<RowDataPacket[]>(
      'SELECT id, model_name, status, price FROM watches WHERE id = ? FOR SHARE',
      [watchId]
    );

    if (watches.length === 0 || watches[0].status !== 'active') {
      await connection.rollback();
      res.status(400).json({ success: false, message: 'Selected watch is unavailable or inactive.' });
      return;
    }

    // 3. Find and lock an available physical inventory unit in the requested boutique
    // Prevent double booking of the same physical watch using FOR UPDATE
    const [availableInventory] = await connection.query<RowDataPacket[]>(
      `SELECT id, serial_number, boutique_id 
       FROM inventory 
       WHERE watch_id = ? AND boutique_id = ? AND status = 'available' 
       ORDER BY id ASC 
       LIMIT 1 
       FOR UPDATE`,
      [watchId, boutiqueId]
    );

    let assignedInventoryId: number | null = null;
    let assignedSerialNumber: string | null = null;

    if (availableInventory.length > 0) {
      assignedInventoryId = availableInventory[0].id;
      assignedSerialNumber = availableInventory[0].serial_number;
    } else {
      // Check if there is stock in any boutique for reservation
      const [anyStock] = await connection.query<RowDataPacket[]>(
        `SELECT id, serial_number, boutique_id 
         FROM inventory 
         WHERE watch_id = ? AND status = 'available' 
         ORDER BY id ASC 
         LIMIT 1 
         FOR UPDATE`,
        [watchId]
      );

      if (anyStock.length > 0) {
        assignedInventoryId = anyStock[0].id;
        assignedSerialNumber = anyStock[0].serial_number;
      }
    }

    if (bookingType === 'reservation' && !assignedInventoryId) {
      await connection.rollback();
      res.status(409).json({
        success: false,
        message: 'No available physical watch units in stock for immediate reservation. You may submit an In-Store Viewing or Purchase Inquiry.',
      });
      return;
    }

    // 4. Generate unique reference: LUX-YYYY-XXXXX
    const currentYear = new Date().getFullYear();
    const [maxSeq] = await connection.query<RowDataPacket[]>(
      'SELECT COALESCE(MAX(id), 0) + 1 AS next_seq FROM bookings'
    );
    let nextSeq = maxSeq[0].next_seq;
    let bookingReference = `LUX-${currentYear}-${String(nextSeq).padStart(5, '0')}`;

    // Verify uniqueness
    let exists = true;
    while (exists) {
      const [refCheck] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM bookings WHERE booking_reference = ?',
        [bookingReference]
      );
      if (refCheck.length === 0) {
        exists = false;
      } else {
        nextSeq++;
        bookingReference = `LUX-${currentYear}-${String(nextSeq).padStart(5, '0')}`;
      }
    }

    // 5. Insert booking record
    const [insertResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO bookings (
        booking_reference, customer_id, watch_id, inventory_id, boutique_id,
        booking_date, preferred_time, booking_type, status, special_instructions
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        bookingReference,
        customerProfileId,
        watchId,
        assignedInventoryId,
        boutiqueId,
        bookingDate,
        preferredTime,
        bookingType,
        specialInstructions || null,
      ]
    );

    const bookingId = insertResult.insertId;

    // 6. Insert notification for customer
    await connection.query(
      `INSERT INTO notifications (user_id, title, message, type, reference_id)
       VALUES (?, ?, ?, 'booking', ?)`,
      [
        req.user.id,
        'Booking Request Submitted',
        `Your reservation request ${bookingReference} for ${watches[0].model_name} has been received and is pending boutique confirmation.`,
        bookingId,
      ]
    );

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Booking request placed successfully.',
      booking: {
        id: bookingId,
        bookingReference,
        status: 'pending',
        assignedSerialNumber,
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to create booking.' });
  } finally {
    connection.release();
  }
}

export async function getBookings(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { status, boutiqueId, search, date } = req.query;

  try {
    let query = `
      SELECT 
        bk.id,
        bk.booking_reference,
        bk.booking_date,
        bk.preferred_time,
        bk.booking_type,
        bk.status,
        bk.special_instructions,
        bk.cancellation_reason,
        bk.created_at,
        bk.updated_at,
        cp.id AS customer_profile_id,
        cp.full_name AS customer_name,
        cp.phone AS customer_phone,
        u.email AS customer_email,
        w.id AS watch_id,
        w.model_name,
        w.reference_number,
        w.price,
        w.primary_image_url,
        b.name AS brand_name,
        bt.id AS boutique_id,
        bt.name AS boutique_name,
        bt.city AS boutique_city,
        inv.id AS inventory_id,
        inv.serial_number,
        inv.inventory_code,
        st.id AS staff_id,
        st.full_name AS staff_name
      FROM bookings bk
      INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      INNER JOIN watches w ON bk.watch_id = w.id
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN boutiques bt ON bk.boutique_id = bt.id
      LEFT JOIN inventory inv ON bk.inventory_id = inv.id
      LEFT JOIN staff st ON bk.assigned_staff_id = st.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    // Role-based scoping: Customers can only see their own bookings
    if (req.user.role === 'customer') {
      whereClauses.push('cp.user_id = ?');
      params.push(req.user.id);
    } else if (req.user.role === 'staff' && req.user.staffId) {
      // Staff see assigned bookings or their boutique bookings
      whereClauses.push('(bk.assigned_staff_id = ? OR bk.boutique_id = ?)');
      params.push(req.user.staffId, req.user.boutiqueId || 0);
    }

    if (status) {
      whereClauses.push('bk.status = ?');
      params.push(status);
    }

    if (boutiqueId) {
      whereClauses.push('bk.boutique_id = ?');
      params.push(Number(boutiqueId));
    }

    if (date) {
      whereClauses.push('bk.booking_date = ?');
      params.push(date);
    }

    if (search) {
      whereClauses.push(`(
        bk.booking_reference LIKE ? OR 
        cp.full_name LIKE ? OR 
        u.email LIKE ? OR 
        w.model_name LIKE ? OR 
        w.reference_number LIKE ?
      )`);
      const term = `%${search}%`;
      params.push(term, term, term, term, term);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY bk.booking_date DESC, bk.created_at DESC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      bookings: rows,
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve bookings.' });
  }
}

export async function getBookingById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [bookings] = await pool.query<RowDataPacket[]>(
      `SELECT bk.*,
              cp.full_name AS customer_name, cp.phone AS customer_phone, cp.address, cp.city,
              u.email AS customer_email, u.id AS customer_user_id,
              w.model_name, w.reference_number, w.price, w.primary_image_url, w.case_material, w.dial_color,
              b.name AS brand_name,
              bt.name AS boutique_name, bt.address AS boutique_address, bt.city AS boutique_city, bt.phone AS boutique_phone,
              inv.serial_number, inv.inventory_code, inv.status AS inventory_status,
              st.full_name AS staff_name, st.phone AS staff_phone, st.employee_code
       FROM bookings bk
       INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
       INNER JOIN users u ON cp.user_id = u.id
       INNER JOIN watches w ON bk.watch_id = w.id
       INNER JOIN brands b ON w.brand_id = b.id
       INNER JOIN boutiques bt ON bk.boutique_id = bt.id
       LEFT JOIN inventory inv ON bk.inventory_id = inv.id
       LEFT JOIN staff st ON bk.assigned_staff_id = st.id
       WHERE bk.id = ?`,
      [id]
    );

    if (bookings.length === 0) {
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    const booking = bookings[0];

    // Authorization: customer can only view own booking
    if (req.user?.role === 'customer' && booking.customer_user_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized to view this booking.' });
      return;
    }

    // Fetch booking status timeline history
    const [history] = await pool.query<RowDataPacket[]>(
      `SELECT bsh.*, u.email AS changed_by_email, u.role AS changed_by_role
       FROM booking_status_history bsh
       LEFT JOIN users u ON bsh.changed_by_user_id = u.id
       WHERE bsh.booking_id = ?
       ORDER BY bsh.created_at ASC`,
      [id]
    );

    res.status(200).json({
      success: true,
      booking: {
        ...booking,
        history,
      },
    });
  } catch (error) {
    console.error('Error fetching booking details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve booking details.' });
  }
}

export async function updateBookingStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { status, inventoryId, assignedStaffId, comment, cancellationReason } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [bookings] = await connection.query<RowDataPacket[]>(
      `SELECT bk.*, cp.user_id AS customer_user_id, w.model_name 
       FROM bookings bk 
       INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
       INNER JOIN watches w ON bk.watch_id = w.id
       WHERE bk.id = ? FOR UPDATE`,
      [id]
    );

    if (bookings.length === 0) {
      await connection.rollback();
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    const booking = bookings[0];

    // Check staff permissions: staff can only update bookings for their boutique or assigned to them
    if (req.user?.role === 'staff' && req.user.staffId) {
      if (booking.assigned_staff_id !== req.user.staffId && booking.boutique_id !== req.user.boutiqueId) {
        await connection.rollback();
        res.status(403).json({ success: false, message: 'Unauthorized to modify bookings for other boutiques.' });
        return;
      }
    }

    let finalInventoryId = inventoryId !== undefined ? inventoryId : booking.inventory_id;

    // If transitioning to confirmed, make sure an available inventory unit is assigned
    if (status === 'confirmed' && !finalInventoryId) {
      const [avail] = await connection.query<RowDataPacket[]>(
        `SELECT id FROM inventory 
         WHERE watch_id = ? AND boutique_id = ? AND status = 'available' 
         ORDER BY id ASC LIMIT 1 FOR UPDATE`,
        [booking.watch_id, booking.boutique_id]
      );
      if (avail.length > 0) {
        finalInventoryId = avail[0].id;
      }
    }

    // Update the booking row
    await connection.query(
      `UPDATE bookings SET
        status = ?,
        inventory_id = ?,
        assigned_staff_id = COALESCE(?, assigned_staff_id),
        cancellation_reason = COALESCE(?, cancellation_reason)
       WHERE id = ?`,
      [status, finalInventoryId, assignedStaffId, cancellationReason || null, id]
    );

    // The SQL trigger trg_bookings_after_update will automatically update inventory status
    // and record to booking_status_history. If user specified a custom comment, update it:
    if (comment) {
      await connection.query(
        `UPDATE booking_status_history 
         SET comment = ?, changed_by_user_id = ?
         WHERE booking_id = ? 
         ORDER BY id DESC LIMIT 1`,
        [comment, req.user?.id || null, id]
      );
    }

    // Send customer notification
    await connection.query(
      `INSERT INTO notifications (user_id, title, message, type, reference_id)
       VALUES (?, ?, ?, 'booking', ?)`,
      [
        booking.customer_user_id,
        `Booking ${status.toUpperCase()} - ${booking.booking_reference}`,
        `Your reservation for ${booking.model_name} is now ${status}. ${comment || ''}`,
        id,
      ]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: `Booking status updated to ${status}.`,
    });
  } catch (error) {
    await connection.rollback();
    console.error('Update booking status error:', error);
    res.status(500).json({ success: false, message: 'Failed to update booking status.' });
  } finally {
    connection.release();
  }
}

export async function cancelBooking(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { reason } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [bookings] = await connection.query<RowDataPacket[]>(
      `SELECT bk.*, cp.user_id AS customer_user_id 
       FROM bookings bk
       INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
       WHERE bk.id = ? FOR UPDATE`,
      [id]
    );

    if (bookings.length === 0) {
      await connection.rollback();
      res.status(404).json({ success: false, message: 'Booking not found.' });
      return;
    }

    const booking = bookings[0];

    // Customer can only cancel their own booking
    if (req.user?.role === 'customer' && booking.customer_user_id !== req.user.id) {
      await connection.rollback();
      res.status(403).json({ success: false, message: 'Unauthorized to cancel this booking.' });
      return;
    }

    if (booking.status === 'cancelled' || booking.status === 'completed') {
      await connection.rollback();
      res.status(400).json({
        success: false,
        message: `Booking cannot be cancelled because it is already ${booking.status}.`,
      });
      return;
    }

    // Call stored procedure sp_cancel_watch_booking or execute directly:
    await connection.query(
      `UPDATE bookings 
       SET status = 'cancelled', cancellation_reason = ? 
       WHERE id = ?`,
      [reason || 'Cancelled by user request', id]
    );

    // The SQL trigger will automatically release the reserved inventory back to available!
    await connection.commit();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully. Reserved physical inventory restored to boutique stock.',
    });
  } catch (error) {
    await connection.rollback();
    console.error('Cancel booking error:', error);
    res.status(500).json({ success: false, message: 'Failed to cancel booking.' });
  } finally {
    connection.release();
  }
}

export async function assignStaff(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { staffId } = req.body;

  try {
    const [staff] = await pool.query<RowDataPacket[]>(
      'SELECT id, full_name FROM staff WHERE id = ?',
      [staffId]
    );

    if (staff.length === 0) {
      res.status(404).json({ success: false, message: 'Staff specialist not found.' });
      return;
    }

    await pool.query('UPDATE bookings SET assigned_staff_id = ? WHERE id = ?', [
      staffId,
      id,
    ]);

    res.status(200).json({
      success: true,
      message: `Assigned specialist ${staff[0].full_name} to booking.`,
    });
  } catch (error) {
    console.error('Assign staff error:', error);
    res.status(500).json({ success: false, message: 'Failed to assign staff specialist.' });
  }
}
