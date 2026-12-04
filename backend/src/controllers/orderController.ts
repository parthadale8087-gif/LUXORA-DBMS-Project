import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function createOrder(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { boutiqueId, items, shippingAddress, notes } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    res.status(400).json({ success: false, message: 'Order must contain at least one watch.' });
    return;
  }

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
        res.status(404).json({ success: false, message: 'Customer profile not found.' });
        return;
      }
      customerProfileId = profiles[0].id;
    }

    let subtotal = 0;
    const validatedItems: Array<{ watchId: number; inventoryId: number | null; unitPrice: number; quantity: number }> = [];

    // Verify each item is an active watch
    for (const item of items) {
      const [watches] = await connection.query<RowDataPacket[]>(
        'SELECT id, price, status, model_name FROM watches WHERE id = ? FOR SHARE',
        [item.watchId]
      );

      if (watches.length === 0 || watches[0].status !== 'active') {
        await connection.rollback();
        res.status(400).json({ success: false, message: `Watch #${item.watchId} is inactive or invalid.` });
        return;
      }

      const unitPrice = parseFloat(watches[0].price);
      const qty = item.quantity || 1;
      subtotal += unitPrice * qty;

      // Check available inventory unit
      let inventoryId: number | null = item.inventoryId || null;
      if (!inventoryId) {
        const [inv] = await connection.query<RowDataPacket[]>(
          `SELECT id FROM inventory 
           WHERE watch_id = ? AND status = 'available' 
           ORDER BY id ASC LIMIT 1 FOR UPDATE`,
          [item.watchId]
        );
        if (inv.length > 0) {
          inventoryId = inv[0].id;
        }
      }

      validatedItems.push({
        watchId: item.watchId,
        inventoryId,
        unitPrice,
        quantity: qty,
      });
    }

    const taxAmount = +(subtotal * 0.08).toFixed(2); // 8% luxury sales tax
    const totalAmount = +(subtotal + taxAmount).toFixed(2);

    // Generate reference ORD-YYYY-XXXXX
    const currentYear = new Date().getFullYear();
    const [maxSeq] = await connection.query<RowDataPacket[]>(
      'SELECT COALESCE(MAX(id), 0) + 1 AS next_seq FROM orders'
    );
    const orderReference = `ORD-${currentYear}-${String(maxSeq[0].next_seq).padStart(5, '0')}`;

    const [orderResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO orders (
        order_reference, customer_id, boutique_id, total_amount, tax_amount,
        status, shipping_address, notes
      ) VALUES (?, ?, ?, ?, ?, 'pending', ?, ?)`,
      [
        orderReference,
        customerProfileId,
        boutiqueId,
        totalAmount,
        taxAmount,
        shippingAddress || 'Boutique Collection',
        notes || null,
      ]
    );

    const orderId = orderResult.insertId;

    // Insert order items
    for (const vItem of validatedItems) {
      await connection.query(
        `INSERT INTO order_items (order_id, watch_id, inventory_id, unit_price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, vItem.watchId, vItem.inventoryId, vItem.unitPrice, vItem.quantity]
      );
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Luxury watch order placed successfully.',
      order: {
        id: orderId,
        orderReference,
        totalAmount,
        taxAmount,
        status: 'pending',
      },
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, message: 'Failed to process order.' });
  } finally {
    connection.release();
  }
}

export async function getOrders(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Authentication required.' });
    return;
  }

  const { status, boutiqueId } = req.query;

  try {
    let query = `
      SELECT 
        o.*,
        cp.full_name AS customer_name,
        cp.phone AS customer_phone,
        u.email AS customer_email,
        bt.name AS boutique_name,
        bt.city AS boutique_city,
        COUNT(oi.id) AS total_items,
        p.id AS payment_id,
        p.payment_status,
        p.payment_method
      FROM orders o
      INNER JOIN customer_profiles cp ON o.customer_id = cp.id
      INNER JOIN users u ON cp.user_id = u.id
      INNER JOIN boutiques bt ON o.boutique_id = bt.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN payments p ON o.id = p.order_id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    if (req.user.role === 'customer') {
      whereClauses.push('cp.user_id = ?');
      params.push(req.user.id);
    }

    if (status) {
      whereClauses.push('o.status = ?');
      params.push(status);
    }

    if (boutiqueId) {
      whereClauses.push('o.boutique_id = ?');
      params.push(Number(boutiqueId));
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += `
      GROUP BY o.id, cp.full_name, cp.phone, u.email, bt.name, bt.city, p.id, p.payment_status, p.payment_method
      ORDER BY o.created_at DESC
    `;

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      orders: rows,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve orders.' });
  }
}

export async function getOrderById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [orders] = await pool.query<RowDataPacket[]>(
      `SELECT o.*,
              cp.full_name AS customer_name, cp.phone AS customer_phone, cp.address AS customer_address, cp.city AS customer_city,
              u.email AS customer_email, u.id AS customer_user_id,
              bt.name AS boutique_name, bt.address AS boutique_address, bt.city AS boutique_city, bt.phone AS boutique_phone, bt.email AS boutique_email
       FROM orders o
       INNER JOIN customer_profiles cp ON o.customer_id = cp.id
       INNER JOIN users u ON cp.user_id = u.id
       INNER JOIN boutiques bt ON o.boutique_id = bt.id
       WHERE o.id = ?`,
      [id]
    );

    if (orders.length === 0) {
      res.status(404).json({ success: false, message: 'Order not found.' });
      return;
    }

    const order = orders[0];

    // Customer isolation check
    if (req.user?.role === 'customer' && order.customer_user_id !== req.user.id) {
      res.status(403).json({ success: false, message: 'Unauthorized to view this order.' });
      return;
    }

    // Fetch order items with watch details
    const [items] = await pool.query<RowDataPacket[]>(
      `SELECT oi.*, 
              w.model_name, w.reference_number, w.primary_image_url, w.case_material, w.dial_color,
              b.name AS brand_name,
              inv.serial_number, inv.inventory_code
       FROM order_items oi
       INNER JOIN watches w ON oi.watch_id = w.id
       INNER JOIN brands b ON w.brand_id = b.id
       LEFT JOIN inventory inv ON oi.inventory_id = inv.id
       WHERE oi.order_id = ?`,
      [id]
    );

    // Fetch payment records
    const [payments] = await pool.query<RowDataPacket[]>(
      'SELECT * FROM payments WHERE order_id = ?',
      [id]
    );

    res.status(200).json({
      success: true,
      order: {
        ...order,
        items,
        payments,
      },
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve order details.' });
  }
}

export async function updateOrderStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const { status } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    await connection.query('UPDATE orders SET status = ? WHERE id = ?', [status, id]);

    // If order is completed, mark any assigned inventory units as 'sold'
    if (status === 'completed') {
      const [items] = await connection.query<RowDataPacket[]>(
        'SELECT inventory_id FROM order_items WHERE order_id = ? AND inventory_id IS NOT NULL',
        [id]
      );
      for (const item of items) {
        await connection.query(
          "UPDATE inventory SET status = 'sold' WHERE id = ? AND status != 'sold'",
          [item.inventory_id]
        );
      }
    }

    await connection.commit();

    res.status(200).json({
      success: true,
      message: `Order status updated to ${status}.`,
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, message: 'Failed to update order status.' });
  } finally {
    connection.release();
  }
}
