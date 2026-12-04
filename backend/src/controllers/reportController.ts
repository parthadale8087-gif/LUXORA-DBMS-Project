import { Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getReportData(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { type = 'inventory', startDate, endDate, search, page = '1', limit = '50', format } = req.query;

  try {
    let query = '';
    const params: any[] = [];
    let title = 'Report';

    switch (type) {
      case 'inventory':
      case 'total-inventory':
        title = 'Total Watch Inventory Report';
        query = `
          SELECT 
            inv.inventory_code AS 'Inventory Code',
            inv.serial_number AS 'Serial Number',
            b.name AS 'Brand',
            w.model_name AS 'Watch Model',
            w.reference_number AS 'Reference #',
            c.name AS 'Category',
            bt.name AS 'Boutique Location',
            inv.status AS 'Status',
            inv.condition_grade AS 'Condition',
            inv.purchase_price AS 'Acquisition Cost',
            w.price AS 'Retail Price',
            inv.acquisition_date AS 'Acquired Date'
          FROM inventory inv
          INNER JOIN watches w ON inv.watch_id = w.id
          INNER JOIN brands b ON w.brand_id = b.id
          INNER JOIN watch_categories c ON w.category_id = c.id
          INNER JOIN boutiques bt ON inv.boutique_id = bt.id
        `;
        if (search) {
          query += " WHERE (inv.serial_number LIKE ? OR w.model_name LIKE ? OR b.name LIKE ?)";
          const term = `%${search}%`;
          params.push(term, term, term);
        }
        query += ' ORDER BY inv.id DESC';
        break;

      case 'brand-wise':
        title = 'Brand-wise Watch Distribution Report';
        query = `
          SELECT 
            b.name AS 'Brand Name',
            b.country_of_origin AS 'Country',
            COUNT(DISTINCT w.id) AS 'Catalog Models',
            COUNT(inv.id) AS 'Total Units in Stock',
            SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS 'Available Units',
            SUM(CASE WHEN inv.status = 'reserved' THEN 1 ELSE 0 END) AS 'Reserved Units',
            SUM(CASE WHEN inv.status = 'sold' THEN 1 ELSE 0 END) AS 'Sold Units',
            COALESCE(SUM(CASE WHEN inv.status = 'available' THEN w.price ELSE 0 END), 0) AS 'Available Inventory Valuation'
          FROM brands b
          LEFT JOIN watches w ON b.id = w.brand_id
          LEFT JOIN inventory inv ON w.id = inv.watch_id
          GROUP BY b.id, b.name, b.country_of_origin
          ORDER BY COUNT(DISTINCT w.id) DESC
        `;
        break;

      case 'bookings':
        title = 'Luxury Watch Booking Report';
        query = `
          SELECT 
            bk.booking_reference AS 'Reference',
            cp.full_name AS 'Customer',
            cp.phone AS 'Phone',
            u.email AS 'Email',
            b.name AS 'Brand',
            w.model_name AS 'Watch',
            w.reference_number AS 'Ref #',
            bt.name AS 'Boutique',
            bk.booking_date AS 'Date',
            bk.preferred_time AS 'Time',
            bk.booking_type AS 'Type',
            bk.status AS 'Status',
            COALESCE(st.full_name, 'Unassigned') AS 'Specialist'
          FROM bookings bk
          INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
          INNER JOIN users u ON cp.user_id = u.id
          INNER JOIN watches w ON bk.watch_id = w.id
          INNER JOIN brands b ON w.brand_id = b.id
          INNER JOIN boutiques bt ON bk.boutique_id = bt.id
          LEFT JOIN staff st ON bk.assigned_staff_id = st.id
        `;
        const bkWheres: string[] = [];
        if (startDate) {
          bkWheres.push('bk.booking_date >= ?');
          params.push(startDate);
        }
        if (endDate) {
          bkWheres.push('bk.booking_date <= ?');
          params.push(endDate);
        }
        if (search) {
          bkWheres.push('(bk.booking_reference LIKE ? OR cp.full_name LIKE ? OR w.model_name LIKE ?)');
          const term = `%${search}%`;
          params.push(term, term, term);
        }
        if (bkWheres.length > 0) {
          query += ` WHERE ${bkWheres.join(' AND ')}`;
        }
        query += ' ORDER BY bk.booking_date DESC';
        break;

      case 'customers':
        title = 'Customer Engagement & History Report';
        query = `
          SELECT 
            cp.id AS 'Customer ID',
            cp.full_name AS 'Name',
            u.email AS 'Email',
            cp.phone AS 'Phone',
            cp.city AS 'City',
            cp.state AS 'State',
            COUNT(DISTINCT bk.id) AS 'Total Bookings',
            COUNT(DISTINCT o.id) AS 'Total Orders',
            COALESCE(SUM(o.total_amount), 0) AS 'Lifetime Spend',
            cp.created_at AS 'Registered Date'
          FROM customer_profiles cp
          INNER JOIN users u ON cp.user_id = u.id
          LEFT JOIN bookings bk ON cp.id = bk.customer_id
          LEFT JOIN orders o ON cp.id = o.customer_id AND o.status = 'completed'
          GROUP BY cp.id, cp.full_name, u.email, cp.phone, cp.city, cp.state, cp.created_at
          ORDER BY 'Lifetime Spend' DESC
        `;
        break;

      case 'monthly-revenue':
        title = 'Monthly Revenue Performance Report';
        query = 'SELECT * FROM monthly_revenue_view ORDER BY revenue_year DESC, revenue_month DESC';
        break;

      case 'popular-watches':
        title = 'Popular Luxury Watches Report';
        query = `
          SELECT 
            w.id AS 'Watch ID',
            b.name AS 'Brand',
            w.model_name AS 'Model',
            w.reference_number AS 'Reference #',
            w.price AS 'Retail Price',
            COUNT(DISTINCT bk.id) AS 'Bookings',
            COUNT(DISTINCT oi.id) AS 'Orders',
            COUNT(DISTINCT wi.id) AS 'Wishlist Adds',
            (COUNT(DISTINCT bk.id) * 3 + COUNT(DISTINCT oi.id) * 5 + COUNT(DISTINCT wi.id)) AS 'Popularity Score'
          FROM watches w
          INNER JOIN brands b ON w.brand_id = b.id
          LEFT JOIN bookings bk ON w.id = bk.watch_id
          LEFT JOIN order_items oi ON w.id = oi.watch_id
          LEFT JOIN wishlist_items wi ON w.id = wi.watch_id
          WHERE w.status = 'active'
          GROUP BY w.id, b.name, w.model_name, w.reference_number, w.price
          ORDER BY 'Popularity Score' DESC
        `;
        break;

      case 'sold-watches':
        title = 'Sold Watch Inventory Report';
        query = `
          SELECT 
            inv.serial_number AS 'Serial Number',
            b.name AS 'Brand',
            w.model_name AS 'Model',
            w.reference_number AS 'Reference #',
            bt.name AS 'Sold From Boutique',
            inv.purchase_price AS 'Acquisition Cost',
            w.price AS 'Realized Retail Price',
            inv.updated_at AS 'Sold Timestamp'
          FROM inventory inv
          INNER JOIN watches w ON inv.watch_id = w.id
          INNER JOIN brands b ON w.brand_id = b.id
          INNER JOIN boutiques bt ON inv.boutique_id = bt.id
          WHERE inv.status = 'sold'
          ORDER BY inv.updated_at DESC
        `;
        break;

      case 'reserved-watches':
        title = 'Active Reserved Watches Report';
        query = `
          SELECT 
            inv.serial_number AS 'Serial Number',
            b.name AS 'Brand',
            w.model_name AS 'Model',
            w.reference_number AS 'Reference #',
            bt.name AS 'Boutique Location',
            bk.booking_reference AS 'Active Booking Ref',
            cp.full_name AS 'Reserved For Customer',
            bk.booking_date AS 'Expected Visit Date'
          FROM inventory inv
          INNER JOIN watches w ON inv.watch_id = w.id
          INNER JOIN brands b ON w.brand_id = b.id
          INNER JOIN boutiques bt ON inv.boutique_id = bt.id
          INNER JOIN bookings bk ON inv.id = bk.inventory_id AND bk.status = 'confirmed'
          INNER JOIN customer_profiles cp ON bk.customer_id = cp.id
          WHERE inv.status = 'reserved'
          ORDER BY bk.booking_date ASC
        `;
        break;

      case 'appointments':
        title = 'Boutique Appointments Report';
        query = `
          SELECT 
            apt.appointment_reference AS 'Reference',
            cp.full_name AS 'Customer Name',
            cp.phone AS 'Phone',
            bt.name AS 'Boutique',
            apt.appointment_date AS 'Date',
            apt.appointment_time AS 'Time',
            apt.duration_minutes AS 'Duration (Mins)',
            apt.guest_count AS 'Party Size',
            apt.status AS 'Status',
            COALESCE(st.full_name, 'Unassigned') AS 'Assigned Host'
          FROM appointments apt
          INNER JOIN customer_profiles cp ON apt.customer_id = cp.id
          INNER JOIN boutiques bt ON apt.boutique_id = bt.id
          LEFT JOIN staff st ON apt.staff_id = st.id
          ORDER BY apt.appointment_date DESC
        `;
        break;

      case 'payments':
      default:
        title = 'Payment & Settlement Report';
        query = `
          SELECT 
            p.payment_reference AS 'Payment Ref',
            p.transaction_reference AS 'Transaction Ref',
            cp.full_name AS 'Customer',
            p.amount AS 'Amount (USD)',
            p.payment_method AS 'Method',
            p.payment_status AS 'Status',
            p.payment_date AS 'Date',
            COALESCE(o.order_reference, bk.booking_reference, 'Direct') AS 'Associated Document'
          FROM payments p
          INNER JOIN customer_profiles cp ON p.customer_id = cp.id
          LEFT JOIN orders o ON p.order_id = o.id
          LEFT JOIN bookings bk ON p.booking_id = bk.id
          ORDER BY p.payment_date DESC
        `;
        break;
    }

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    // CSV Export option
    if (format === 'csv') {
      if (rows.length === 0) {
        res.header('Content-Type', 'text/csv');
        res.attachment(`${type}_report.csv`);
        res.send('No records found');
        return;
      }

      const headers = Object.keys(rows[0]);
      const csvRows = [
        headers.join(','),
        ...rows.map((row) =>
          headers
            .map((field) => {
              const val = row[field];
              if (val === null || val === undefined) return '""';
              const stringVal = String(val).replace(/"/g, '""');
              return `"${stringVal}"`;
            })
            .join(',')
        ),
      ];

      res.header('Content-Type', 'text/csv');
      res.attachment(`LUXORA_${type}_report_${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csvRows.join('\r\n'));
      return;
    }

    // JSON response with pagination
    const pageNum = parseInt(page as string, 10) || 1;
    const limitNum = parseInt(limit as string, 10) || 50;
    const offset = (pageNum - 1) * limitNum;
    const paginated = rows.slice(offset, offset + limitNum);

    res.status(200).json({
      success: true,
      title,
      type,
      totalCount: rows.length,
      page: pageNum,
      totalPages: Math.ceil(rows.length / limitNum),
      data: paginated,
    });
  } catch (error) {
    console.error('Error generating report:', error);
    res.status(500).json({ success: false, message: 'Failed to generate report.' });
  }
}
