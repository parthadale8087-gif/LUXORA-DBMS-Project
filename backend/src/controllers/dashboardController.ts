import { Response } from 'express';
import { RowDataPacket } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getDashboardMetrics(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    // 1. Total Luxury Watches
    const [watchCount] = await pool.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total_watches FROM watches WHERE status = 'active'"
    );

    // 2. Total Brands
    const [brandCount] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total_brands FROM brands WHERE is_active = 1'
    );

    // 3. Total Customers
    const [customerCount] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total_customers FROM customer_profiles'
    );

    // 4. Total Staff
    const [staffCount] = await pool.query<RowDataPacket[]>(
      'SELECT COUNT(*) AS total_staff FROM staff WHERE is_active = 1'
    );

    // 5. Booking metrics (Total, Pending, Confirmed, Completed)
    const [bookingMetrics] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) AS total_bookings,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_bookings,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_bookings,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_bookings,
        SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_bookings
       FROM bookings`
    );

    // 6. Inventory metrics (Available, Reserved, Sold, Maintenance)
    const [inventoryMetrics] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) AS total_inventory_units,
        SUM(CASE WHEN status = 'available' THEN 1 ELSE 0 END) AS available_watches,
        SUM(CASE WHEN status = 'reserved' THEN 1 ELSE 0 END) AS reserved_watches,
        SUM(CASE WHEN status = 'sold' THEN 1 ELSE 0 END) AS sold_watches,
        SUM(CASE WHEN status = 'maintenance' THEN 1 ELSE 0 END) AS maintenance_watches
       FROM inventory`
    );

    // 7. Total Revenue from paid payments
    const [revenueMetrics] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COALESCE(SUM(amount), 0) AS total_revenue,
        COUNT(id) AS paid_transactions_count
       FROM payments 
       WHERE payment_status = 'paid'`
    );

    // 8. Order metrics
    const [orderMetrics] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) AS total_orders,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_orders,
        COALESCE(SUM(total_amount), 0) AS total_order_volume
       FROM orders`
    );

    res.status(200).json({
      success: true,
      metrics: {
        totalLuxuryWatches: watchCount[0].total_watches,
        totalBrands: brandCount[0].total_brands,
        totalCustomers: customerCount[0].total_customers,
        totalStaff: staffCount[0].total_staff,
        totalBookings: bookingMetrics[0].total_bookings,
        pendingBookings: bookingMetrics[0].pending_bookings,
        confirmedBookings: bookingMetrics[0].confirmed_bookings,
        completedBookings: bookingMetrics[0].completed_bookings,
        cancelledBookings: bookingMetrics[0].cancelled_bookings,
        availableWatches: inventoryMetrics[0].available_watches,
        reservedWatches: inventoryMetrics[0].reserved_watches,
        soldWatches: inventoryMetrics[0].sold_watches,
        maintenanceWatches: inventoryMetrics[0].maintenance_watches,
        totalRevenue: parseFloat(revenueMetrics[0].total_revenue),
        totalOrders: orderMetrics[0].total_orders,
      },
    });
  } catch (error) {
    console.error('Error fetching dashboard metrics:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve dashboard metrics.' });
  }
}

export async function getAnalyticsData(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    // 1. Monthly Revenue Chart Data
    const [monthlyRevenue] = await pool.query<RowDataPacket[]>(
      `SELECT 
        DATE_FORMAT(payment_date, '%b %Y') AS month,
        YEAR(payment_date) AS year_num,
        MONTH(payment_date) AS month_num,
        COALESCE(SUM(amount), 0) AS revenue,
        COUNT(id) AS transactions
       FROM payments
       WHERE payment_status = 'paid'
       GROUP BY YEAR(payment_date), MONTH(payment_date), DATE_FORMAT(payment_date, '%b %Y')
       ORDER BY year_num ASC, month_num ASC
       LIMIT 12`
    );

    // 2. Monthly Bookings Chart Data
    const [monthlyBookings] = await pool.query<RowDataPacket[]>(
      `SELECT 
        DATE_FORMAT(booking_date, '%b %Y') AS month,
        YEAR(booking_date) AS year_num,
        MONTH(booking_date) AS month_num,
        COUNT(id) AS bookings,
        SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM bookings
       GROUP BY YEAR(booking_date), MONTH(booking_date), DATE_FORMAT(booking_date, '%b %Y')
       ORDER BY year_num ASC, month_num ASC
       LIMIT 12`
    );

    // 3. Brand-wise Watch Distribution
    const [brandDistribution] = await pool.query<RowDataPacket[]>(
      `SELECT 
        b.name,
        COUNT(w.id) AS watch_count,
        COALESCE(SUM(w.price), 0) AS catalog_value
       FROM brands b
       LEFT JOIN watches w ON b.id = w.brand_id AND w.status = 'active'
       GROUP BY b.id, b.name
       ORDER BY watch_count DESC`
    );

    // 4. Most Booked Watches
    const [mostBooked] = await pool.query<RowDataPacket[]>(
      `SELECT 
        w.model_name AS name,
        b.name AS brand,
        w.reference_number,
        COUNT(bk.id) AS bookings,
        w.price
       FROM watches w
       INNER JOIN brands b ON w.brand_id = b.id
       LEFT JOIN bookings bk ON w.id = bk.watch_id
       GROUP BY w.id, w.model_name, b.name, w.reference_number, w.price
       ORDER BY bookings DESC, w.price DESC
       LIMIT 6`
    );

    // 5. Booking Status Distribution
    const [bookingStatusDistribution] = await pool.query<RowDataPacket[]>(
      `SELECT 
        status AS name,
        COUNT(*) AS value
       FROM bookings
       GROUP BY status`
    );

    // 6. Inventory Status Distribution
    const [inventoryStatusDistribution] = await pool.query<RowDataPacket[]>(
      `SELECT 
        status AS name,
        COUNT(*) AS value
       FROM inventory
       GROUP BY status`
    );

    res.status(200).json({
      success: true,
      charts: {
        monthlyRevenue,
        monthlyBookings,
        brandDistribution,
        mostBookedWatches: mostBooked,
        bookingStatusDistribution,
        inventoryStatusDistribution,
      },
    });
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve analytics charts.' });
  }
}
