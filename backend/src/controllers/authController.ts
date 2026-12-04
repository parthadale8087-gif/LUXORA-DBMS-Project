import { Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { pool } from '../config/database';
import { AuthenticatedRequest, AuthUser } from '../types';
import { hashPassword, comparePassword } from '../utils/hash';
import { signToken } from '../utils/jwt';

export async function register(req: AuthenticatedRequest, res: Response): Promise<void> {
  const {
    fullName,
    email,
    phone,
    password,
    address,
    city,
    state,
    pinCode,
    preferredBoutiqueId,
  } = req.body;

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Check if email already exists
    const [existing] = await connection.query<RowDataPacket[]>(
      'SELECT id FROM users WHERE email = ?',
      [email.toLowerCase().trim()]
    );

    if (existing.length > 0) {
      await connection.rollback();
      res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
      return;
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const [userResult] = await connection.query<ResultSetHeader>(
      'INSERT INTO users (email, password_hash, role, is_active) VALUES (?, ?, ?, 1)',
      [email.toLowerCase().trim(), passwordHash, 'customer']
    );

    const userId = userResult.insertId;

    // Create customer profile
    const [profileResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO customer_profiles 
       (user_id, full_name, phone, address, city, state, pin_code, preferred_boutique_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        fullName.trim(),
        phone.trim(),
        address.trim(),
        city.trim(),
        state.trim(),
        pinCode.trim(),
        preferredBoutiqueId || null,
      ]
    );

    const profileId = profileResult.insertId;

    // Create initial empty wishlist
    await connection.query(
      'INSERT INTO wishlists (customer_id) VALUES (?)',
      [profileId]
    );

    // Create welcome notification
    await connection.query(
      `INSERT INTO notifications (user_id, title, message, type) 
       VALUES (?, ?, ?, ?)`,
      [
        userId,
        'Welcome to LUXORA',
        'Welcome to LUXORA Haute Horlogerie. Your luxury watch journey begins here.',
        'system',
      ]
    );

    await connection.commit();

    const authUser: AuthUser = {
      id: userId,
      email: email.toLowerCase().trim(),
      role: 'customer',
      profileId,
      name: fullName.trim(),
      boutiqueId: preferredBoutiqueId || undefined,
    };

    const token = signToken(authUser);

    res.status(201).json({
      success: true,
      message: 'Account registered successfully.',
      token,
      user: authUser,
    });
  } catch (error) {
    await connection.rollback();
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create user account.',
    });
  } finally {
    connection.release();
  }
}

export async function login(req: AuthenticatedRequest, res: Response): Promise<void> {
  const { email, password } = req.body;

  try {
    const [users] = await pool.query<RowDataPacket[]>(
      `SELECT u.id, u.email, u.password_hash, u.role, u.is_active,
              cp.id AS profile_id, cp.full_name, cp.preferred_boutique_id,
              st.id AS staff_id, st.boutique_id AS staff_boutique_id, st.full_name AS staff_name
       FROM users u
       LEFT JOIN customer_profiles cp ON u.id = cp.user_id
       LEFT JOIN staff st ON u.id = st.user_id
       WHERE u.email = ?`,
      [email.toLowerCase().trim()]
    );

    if (users.length === 0) {
      res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
      return;
    }

    const user = users[0];

    if (!user.is_active) {
      res.status(403).json({
        success: false,
        message: 'This account has been deactivated. Please contact concierge.',
      });
      return;
    }

    const passwordValid = await comparePassword(password, user.password_hash);
    if (!passwordValid) {
      res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
      return;
    }

    const authUser: AuthUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      profileId: user.profile_id || undefined,
      staffId: user.staff_id || undefined,
      name: user.full_name || user.staff_name || (user.role === 'admin' ? 'Boutique Administrator' : user.email),
      boutiqueId: user.staff_boutique_id || user.preferred_boutique_id || undefined,
    };

    const token = signToken(authUser);

    res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: authUser,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'An error occurred during authentication.',
    });
  }
}

export async function getCurrentUser(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT u.id, u.email, u.role, u.is_active, u.created_at,
              cp.id AS profile_id, cp.full_name, cp.phone, cp.address, cp.city, cp.state, cp.pin_code,
              cp.preferred_boutique_id, cp.avatar_url,
              st.id AS staff_id, st.employee_code, st.phone AS staff_phone, st.designation,
              st.boutique_id AS staff_boutique_id,
              b.name AS boutique_name
       FROM users u
       LEFT JOIN customer_profiles cp ON u.id = cp.user_id
       LEFT JOIN staff st ON u.id = st.user_id
       LEFT JOIN boutiques b ON (cp.preferred_boutique_id = b.id OR st.boutique_id = b.id)
       WHERE u.id = ?`,
      [req.user.id]
    );

    if (rows.length === 0) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    res.status(200).json({
      success: true,
      user: rows[0],
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  const { fullName, phone, address, city, state, pinCode, preferredBoutiqueId, avatarUrl } = req.body;

  try {
    if (req.user.role === 'customer') {
      await pool.query(
        `UPDATE customer_profiles 
         SET full_name = COALESCE(?, full_name),
             phone = COALESCE(?, phone),
             address = COALESCE(?, address),
             city = COALESCE(?, city),
             state = COALESCE(?, state),
             pin_code = COALESCE(?, pin_code),
             preferred_boutique_id = ?,
             avatar_url = COALESCE(?, avatar_url)
         WHERE user_id = ?`,
        [
          fullName,
          phone,
          address,
          city,
          state,
          pinCode,
          preferredBoutiqueId !== undefined ? preferredBoutiqueId : null,
          avatarUrl,
          req.user.id,
        ]
      );
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
    });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
}

export async function changePassword(req: AuthenticatedRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ success: false, message: 'Not authenticated.' });
    return;
  }

  const { currentPassword, newPassword } = req.body;

  try {
    const [users] = await pool.query<RowDataPacket[]>(
      'SELECT password_hash FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      res.status(404).json({ success: false, message: 'User not found.' });
      return;
    }

    const isValid = await comparePassword(currentPassword, users[0].password_hash);
    if (!isValid) {
      res.status(400).json({ success: false, message: 'Current password does not match.' });
      return;
    }

    const newHash = await hashPassword(newPassword);
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [
      newHash,
      req.user.id,
    ]);

    res.status(200).json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Failed to change password.' });
  }
}

export async function logout(_req: AuthenticatedRequest, res: Response): Promise<void> {
  // Stateless JWT logout (client clears token)
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
}
