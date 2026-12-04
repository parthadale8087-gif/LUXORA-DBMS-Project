import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function simulatePayment(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const {
    orderId,
    bookingId,
    amount,
    paymentMethod = 'card',
    paymentStatus = 'paid',
    notes,
  } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    let customerProfileId = req.user.profileId;
    if (!customerProfileId) {
      const [profiles] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM customer_profiles WHERE user_id = ?',
        [req.user.id]
      );
      if (profiles.length === 0) {
        await connection.rollback();
        res.status(404).json({ success: false, message: 'Customer profile required.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    // Generate unique payment reference & transaction reference
    const currentYear = new Date().getFullYear();
    const [maxSeq] = await connection.query<RowDataPacket[]>(
      'SELECT COALESCE(MAX(id), 0) + 1 AS next_seq FROM payments'
    );
    const paymentReference = `PAY-${currentYear}-${String(maxSeq[0].next_seq).padStart(5, '0')}`;
    const transactionReference = `TXN-SIM-${paymentMethod.toUpperCase()}-${Date.now().toString().slice(-8)}`;

    const [paymentResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO payments (
        payment_reference, customer_id, booking_id, order_id, amount,
        payment_method, payment_status, transaction_reference, payment_date, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)`,
      [
        paymentReference,
        customerProfileId,
        bookingId || null,
        orderId || null,
        amount,
        paymentMethod,
        paymentStatus,
        transactionReference,
        notes || 'Simulated transaction for academic DBMS evaluation.',
      ]
    );

    // If payment for order is paid, update order status to confirmed
    if (orderId && paymentStatus === 'paid') {
      await connection.query("UPDATE orders SET status = 'confirmed' WHERE id = ?", [orderId]);
    }

    // If payment for booking is deposit and paid, update booking status to confirmed
    if (bookingId && paymentStatus === 'paid') {
      await connection.query("UPDATE bookings SET status = 'confirmed' WHERE id = ?", [bookingId]);
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Simulated payment transaction logged successfully.',
      isSimulation: true,
      payment: {
        id: paymentResult.insertId,
        paymentReference,
        transactionReference,
        amount,
        paymentMethod,
        paymentStatus,
        paymentDate: new Date(),
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error simulating payment:', error);
    res.status(500).json({ success: false, message: 'Failed to record simulated payment.' });
  } finally {
    connection.release();
  }
}

export async function getPayments(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { status, method, startDate, endDate } = req.query;

  try {
    let query = `
      SELECT 
        p.*,
        cp.full_name AS customer_name,
        u.email AS customer_email,
        o.order_reference,
        bk.booking_reference
      FROM payments p
      INNER JOIN customer_profiles cp ON p.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      LEFT JOIN orders o ON p.order_id = o.id
      LEFT JOIN bookings bk ON p.booking_id = bk.id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (req.user.role === 'customer') {
      whereClauses.push('cp.user_id = ?');
      params.push(req.user.id);
    }

    if (status) {
      whereClauses.push('p.payment_status = ?');
      params.push(status);
    }

    if (method) {
      whereClauses.push('p.payment_method = ?');
      params.push(method);
    }

    if (startDate) {
      whereClauses.push('p.payment_date >= ?');
      params.push(startDate);
    }

    if (endDate) {
      whereClauses.push('p.payment_date <= ?');
      params.push(endDate);
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += ' ORDER BY p.payment_date DESC';

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      payments: rows,
    });
  } catch (error) {
    console.error('Error fetching payments:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve payments.' });
  }
}

export async function getPaymentById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [payments] = await pool.query<RowDataPacket[]>(
      `SELECT p.*,
              cp.full_name AS customer_name, cp.phone AS customer_phone,
              u.email AS customer_email, u.id AS customer_user_id,
              o.order_reference, o.total_amount AS order_total,
              bk.booking_reference
       FROM payments p
       INNER JOIN customer_profiles cp ON p.customer_id = cp.id
       INNER JOIN users u ON cp.user_id = u.id
       LEFT JOIN orders o ON p.order_id = o.id
       LEFT JOIN bookings bk ON p.booking_id = bk.id
       WHERE p.id = ?`,
      [id]
    );

    if (payments.length === 0) {
      res.status(404).json({ success: false, message: 'Payment record not found.' });
      return;
    }

    const payment = payments[0];

    if (req.user?.role === 'customer' && payment.customer_user_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized to view this payment.' });
      return;
    }

    res.status(200).json({
      success: true,
      payment,
    });
  } catch (error) {
    console.error('Error fetching payment details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve payment details.' });
  }
}
