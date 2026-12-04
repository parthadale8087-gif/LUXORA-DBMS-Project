import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest } from '../types';

export async function getWatches(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const {
      search,
      brand,
      brandId,
      category,
      categoryId,
      minPrice,
      maxPrice,
      movement,
      caseMaterial,
      dialColor,
      strapMaterial,
      gender,
      availability,
      sort,
      featured,
      limited,
      status,
      limit = '50',
      page = '1',
    } = req.query;

    let query = `
      SELECT 
        w.id,
        w.brand_id,
        w.category_id,
        w.model_name,
        w.reference_number,
        w.description,
        w.price,
        w.movement,
        w.case_material,
        w.case_diameter_mm,
        w.case_thickness_mm,
        w.dial_color,
        w.strap_material,
        w.water_resistance,
        w.power_reserve_hours,
        w.crystal_material,
        w.complications,
        w.warranty_years,
        w.release_year,
        w.gender,
        w.primary_image_url,
        w.is_featured,
        w.is_limited_edition,
        w.status,
        w.created_at,
        b.name AS brand_name,
        b.slug AS brand_slug,
        b.logo_url AS brand_logo_url,
        c.name AS category_name,
        c.slug AS category_slug,
        COALESCE(SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END), 0) AS available_units,
        COALESCE(COUNT(inv.id), 0) AS total_units
      FROM watches w
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN watch_categories c ON w.category_id = c.id
      LEFT JOIN inventory inv ON w.id = inv.watch_id
    `;

    const whereClauses: string[] = [];
    const params: any[] = [];

    // Customer public queries default to active status
    if (status) {
      whereClauses.push('w.status = ?');
      params.push(status);
    } else {
      whereClauses.push("w.status = 'active'");
    }

    if (search) {
      whereClauses.push(`(
        w.model_name LIKE ? OR 
        w.reference_number LIKE ? OR 
        b.name LIKE ? OR 
        c.name LIKE ?
      )`);
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    if (brand) {
      whereClauses.push('(b.slug = ? OR b.name = ?)');
      params.push(brand, brand);
    }

    if (brandId) {
      whereClauses.push('w.brand_id = ?');
      params.push(Number(brandId));
    }

    if (category) {
      whereClauses.push('(c.slug = ? OR c.name = ?)');
      params.push(category, category);
    }

    if (categoryId) {
      whereClauses.push('w.category_id = ?');
      params.push(Number(categoryId));
    }

    if (minPrice) {
      whereClauses.push('w.price >= ?');
      params.push(Number(minPrice));
    }

    if (maxPrice) {
      whereClauses.push('w.price <= ?');
      params.push(Number(maxPrice));
    }

    if (movement) {
      whereClauses.push('w.movement = ?');
      params.push(movement);
    }

    if (caseMaterial) {
      whereClauses.push('w.case_material LIKE ?');
      params.push(`%${caseMaterial}%`);
    }

    if (dialColor) {
      whereClauses.push('w.dial_color LIKE ?');
      params.push(`%${dialColor}%`);
    }

    if (strapMaterial) {
      whereClauses.push('w.strap_material LIKE ?');
      params.push(`%${strapMaterial}%`);
    }

    if (gender) {
      whereClauses.push('w.gender = ?');
      params.push(gender);
    }

    if (featured === 'true' || featured === '1') {
      whereClauses.push('w.is_featured = 1');
    }

    if (limited === 'true' || limited === '1') {
      whereClauses.push('w.is_limited_edition = 1');
    }

    if (whereClauses.length > 0) {
      query += ` WHERE ${whereClauses.join(' AND ')}`;
    }

    query += `
      GROUP BY 
        w.id, w.brand_id, w.category_id, w.model_name, w.reference_number,
        w.description, w.price, w.movement, w.case_material, w.case_diameter_mm,
        w.case_thickness_mm, w.dial_color, w.strap_material, w.water_resistance,
        w.power_reserve_hours, w.crystal_material, w.complications, w.warranty_years,
        w.release_year, w.gender, w.primary_image_url, w.is_featured,
        w.is_limited_edition, w.status, w.created_at, b.name, b.slug, b.logo_url,
        c.name, c.slug
    `;

    // Having clause for availability filter
    if (availability === 'available') {
      query += ' HAVING available_units > 0';
    } else if (availability === 'out_of_stock') {
      query += ' HAVING available_units = 0';
    }

    // Sorting
    switch (sort) {
      case 'price_asc':
        query += ' ORDER BY w.price ASC';
        break;
      case 'price_desc':
        query += ' ORDER BY w.price DESC';
        break;
      case 'newest':
        query += ' ORDER BY w.release_year DESC, w.created_at DESC';
        break;
      case 'popular':
        query += ' ORDER BY w.is_featured DESC, w.id ASC';
        break;
      default:
        query += ' ORDER BY w.is_featured DESC, w.price DESC';
    }

    const pageNum = Math.max(1, parseInt(page as string, 10));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit as string, 10)));
    const offset = (pageNum - 1) * limitNum;

    query += ` LIMIT ${limitNum} OFFSET ${offset}`;

    const [rows] = await pool.query<RowDataPacket[]>(query, params);

    res.status(200).json({
      success: true,
      count: rows.length,
      page: pageNum,
      watches: rows,
    });
  } catch (error) {
    console.error('Error fetching watches:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve watches.' });
  }
}

export async function getWatchById(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    const [watches] = await pool.query<RowDataPacket[]>(
      `SELECT 
        w.*,
        b.name AS brand_name,
        b.slug AS brand_slug,
        b.logo_url AS brand_logo_url,
        b.description AS brand_description,
        b.country_of_origin AS brand_country,
        b.founded_year AS brand_founded_year,
        c.name AS category_name,
        c.slug AS category_slug,
        COALESCE(SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END), 0) AS available_units,
        COALESCE(COUNT(inv.id), 0) AS total_units
      FROM watches w
      INNER JOIN brands b ON w.brand_id = b.id
      INNER JOIN watch_categories c ON w.category_id = c.id
      LEFT JOIN inventory inv ON w.id = inv.watch_id
      WHERE w.id = ?
      GROUP BY w.id, b.id, c.id`,
      [id]
    );

    if (watches.length === 0) {
      res.status(404).json({ success: false, message: 'Watch not found.' });
      return;
    }

    const watch = watches[0];

    // Fetch watch gallery images
    const [images] = await pool.query<RowDataPacket[]>(
      'SELECT id, image_url, caption, display_order, is_primary FROM watch_images WHERE watch_id = ? ORDER BY display_order ASC',
      [id]
    );

    // Fetch inventory availability per boutique
    const [boutiqueStock] = await pool.query<RowDataPacket[]>(
      `SELECT bt.id AS boutique_id, bt.name AS boutique_name, bt.city, bt.country,
              COUNT(inv.id) AS total_units,
              SUM(CASE WHEN inv.status = 'available' THEN 1 ELSE 0 END) AS available_units
       FROM boutiques bt
       LEFT JOIN inventory inv ON bt.id = inv.boutique_id AND inv.watch_id = ?
       WHERE bt.is_active = 1
       GROUP BY bt.id, bt.name, bt.city, bt.country`,
      [id]
    );

    // Fetch official certificates for this watch model
    const [certificates] = await pool.query<RowDataPacket[]>(
      `SELECT cert.*, inv.serial_number 
       FROM watch_certificates cert
       INNER JOIN inventory inv ON cert.inventory_id = inv.id
       WHERE cert.watch_id = ?`,
      [id]
    );

    // Fetch related watches from the same brand or category
    const [related] = await pool.query<RowDataPacket[]>(
      `SELECT w.id, w.model_name, w.reference_number, w.price, w.primary_image_url,
              b.name AS brand_name, c.name AS category_name
       FROM watches w
       INNER JOIN brands b ON w.brand_id = b.id
       INNER JOIN watch_categories c ON w.category_id = c.id
       WHERE (w.brand_id = ? OR w.category_id = ?) AND w.id != ? AND w.status = 'active'
       LIMIT 4`,
      [watch.brand_id, watch.category_id, id]
    );

    res.status(200).json({
      success: true,
      watch: {
        ...watch,
        images: images.length > 0 ? images : [{ id: 0, image_url: watch.primary_image_url, is_primary: true }],
        boutiqueStock,
        certificates,
        relatedWatches: related,
      },
    });
  } catch (error) {
    console.error('Error fetching watch details:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve watch details.' });
  }
}

export async function createWatch(req: AuthenticatedRequest, res: Response): Promise<void> {
  const {
    brandId,
    categoryId,
    modelName,
    referenceNumber,
    description,
    price,
    movement,
    caseMaterial,
    caseDiameterMm,
    caseThicknessMm,
    dialColor,
    strapMaterial,
    waterResistance,
    powerReserveHours,
    crystalMaterial,
    complications,
    warrantyYears,
    releaseYear,
    gender,
    primaryImageUrl,
    isFeatured,
    isLimitedEdition,
    status,
    additionalImages,
  } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Check unique reference number
    const [existing] = await connection.query<RowDataPacket[]>(
      'SELECT id FROM watches WHERE reference_number = ?',
      [referenceNumber.trim()]
    );

    if (existing.length > 0) {
      await connection.rollback();
      res.status(409).json({
        success: false,
        message: 'A watch with this reference number already exists.',
      });
      return;
    }

    const [result] = await connection.query<ResultSetHeader>(
      `INSERT INTO watches (
        brand_id, category_id, model_name, reference_number, description, price,
        movement, case_material, case_diameter_mm, case_thickness_mm, dial_color,
        strap_material, water_resistance, power_reserve_hours, crystal_material,
        complications, warranty_years, release_year, gender, primary_image_url,
        is_featured, is_limited_edition, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        brandId,
        categoryId,
        modelName.trim(),
        referenceNumber.trim(),
        description.trim(),
        price,
        movement,
        caseMaterial.trim(),
        caseDiameterMm,
        caseThicknessMm || 12.0,
        dialColor.trim(),
        strapMaterial.trim(),
        waterResistance || '100m / 330ft',
        powerReserveHours || 48,
        crystalMaterial || 'Sapphire Crystal',
        complications || 'Date',
        warrantyYears || 5,
        releaseYear || null,
        gender || 'Unisex',
        primaryImageUrl.trim(),
        isFeatured ? 1 : 0,
        isLimitedEdition ? 1 : 0,
        status || 'active',
      ]
    );

    const watchId = result.insertId;

    // Add primary image to watch_images
    await connection.query(
      'INSERT INTO watch_images (watch_id, image_url, caption, display_order, is_primary) VALUES (?, ?, ?, 1, 1)',
      [watchId, primaryImageUrl.trim(), 'Primary front view']
    );

    // Add additional gallery images if provided
    if (additionalImages && Array.isArray(additionalImages)) {
      for (let i = 0; i < additionalImages.length; i++) {
        const url = additionalImages[i];
        if (url) {
          await connection.query(
            'INSERT INTO watch_images (watch_id, image_url, caption, display_order, is_primary) VALUES (?, ?, ?, ?, 0)',
            [watchId, url.trim(), `Gallery view ${i + 1}`, i + 2]
          );
        }
      }
    }

    await connection.commit();

    res.status(201).json({
      success: true,
      message: 'Luxury watch created successfully.',
      watchId,
    });
  } catch (error) {
    await connection.rollback();
    console.error('Error creating watch:', error);
    res.status(500).json({ success: false, message: 'Failed to create watch.' });
  } finally {
    connection.release();
  }
}

export async function updateWatch(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;
  const {
    brandId,
    categoryId,
    modelName,
    referenceNumber,
    description,
    price,
    movement,
    caseMaterial,
    caseDiameterMm,
    caseThicknessMm,
    dialColor,
    strapMaterial,
    waterResistance,
    powerReserveHours,
    crystalMaterial,
    complications,
    warrantyYears,
    releaseYear,
    gender,
    primaryImageUrl,
    isFeatured,
    isLimitedEdition,
    status,
  } = req.body;

  try {
    // Check if watch exists
    const [watches] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM watches WHERE id = ?',
      [id]
    );

    if (watches.length === 0) {
      res.status(404).json({ success: false, message: 'Watch not found.' });
      return;
    }

    // Check unique ref number collision
    if (referenceNumber) {
      const [refCheck] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM watches WHERE reference_number = ? AND id != ?',
        [referenceNumber.trim(), id]
      );
      if (refCheck.length > 0) {
        res.status(409).json({ success: false, message: 'Reference number already in use by another watch.' });
        return;
      }
    }

    await pool.query(
      `UPDATE watches SET
        brand_id = COALESCE(?, brand_id),
        category_id = COALESCE(?, category_id),
        model_name = COALESCE(?, model_name),
        reference_number = COALESCE(?, reference_number),
        description = COALESCE(?, description),
        price = COALESCE(?, price),
        movement = COALESCE(?, movement),
        case_material = COALESCE(?, case_material),
        case_diameter_mm = COALESCE(?, case_diameter_mm),
        case_thickness_mm = COALESCE(?, case_thickness_mm),
        dial_color = COALESCE(?, dial_color),
        strap_material = COALESCE(?, strap_material),
        water_resistance = COALESCE(?, water_resistance),
        power_reserve_hours = COALESCE(?, power_reserve_hours),
        crystal_material = COALESCE(?, crystal_material),
        complications = COALESCE(?, complications),
        warranty_years = COALESCE(?, warranty_years),
        release_year = COALESCE(?, release_year),
        gender = COALESCE(?, gender),
        primary_image_url = COALESCE(?, primary_image_url),
        is_featured = COALESCE(?, is_featured),
        is_limited_edition = COALESCE(?, is_limited_edition),
        status = COALESCE(?, status)
      WHERE id = ?`,
      [
        brandId,
        categoryId,
        modelName,
        referenceNumber,
        description,
        price,
        movement,
        caseMaterial,
        caseDiameterMm,
        caseThicknessMm,
        dialColor,
        strapMaterial,
        waterResistance,
        powerReserveHours,
        crystalMaterial,
        complications,
        warrantyYears,
        releaseYear,
        gender,
        primaryImageUrl,
        isFeatured !== undefined ? (isFeatured ? 1 : 0) : null,
        isLimitedEdition !== undefined ? (isLimitedEdition ? 1 : 0) : null,
        status,
        id,
      ]
    );

    res.status(200).json({
      success: true,
      message: 'Watch updated successfully.',
    });
  } catch (error) {
    console.error('Error updating watch:', error);
    res.status(500).json({ success: false, message: 'Failed to update watch.' });
  }
}

export async function deleteWatch(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { id } = req.params;

  try {
    // Check if watch has existing bookings or order items (preservation rule)
    const [bookings] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM bookings WHERE watch_id = ? LIMIT 1',
      [id]
    );
    const [orders] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM order_items WHERE watch_id = ? LIMIT 1',
      [id]
    );

    if (bookings.length > 0 || orders.length > 0) {
      // Soft-deactivate to preserve historical audit data
      await pool.query("UPDATE watches SET status = 'inactive' WHERE id = ?", [id]);
      res.status(200).json({
        success: true,
        message: 'Watch has historical bookings or orders; deactivated successfully to preserve audit records.',
      });
      return;
    }

    // Otherwise safe to hard delete
    await pool.query('DELETE FROM watches WHERE id = ?', [id]);
    res.status(200).json({
      success: true,
      message: 'Watch deleted successfully.',
    });
  } catch (error) {
    console.error('Error deleting watch:', error);
    res.status(500).json({ success: false, message: 'Failed to delete watch.' });
  }
}
