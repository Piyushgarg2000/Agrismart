import db from '../db_connection.js';
import { sendOtpMail } from '../utils/email.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const generateToken = (id, role) =>
    jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const setCookieToken = (res, token) => {
    res.cookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
};

export const register = async (req, res) => {
    try {
        const { first_name, last_name, email, phone, password, role, location } = req.body;

        if (!first_name || !last_name || !email || !phone || !password || !role || !location) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }
        if (password.length < 8) {
            return res.status(400).json({ success: false, message: 'Password must be at least 8 characters' });
        }
        if (!['farmer', 'buyer'].includes(role)) {
            return res.status(400).json({ success: false, message: 'Role must be farmer or buyer' });
        }

        const [existing] = await db.query('SELECT user_id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ success: false, message: 'Email is already registered' });
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const passwordHash = await bcrypt.hash(password, 12);

        await db.query('DELETE FROM otps WHERE email = ? AND action = ?', [email, 'userverification']);

        const [result] = await db.query(
            'INSERT INTO otps (first_name, last_name, email, phone, role, password_hash, location, otp, action) VALUES (?,?,?,?,?,?,?,?,?)',
            [first_name, last_name, email, phone, role, passwordHash, location, otp, 'userverification']
        );

        const info = await sendOtpMail(email, otp, 'userverification');
        if (!info || info.accepted.length === 0) {
            return res.status(500).json({ success: false, message: 'Failed to send OTP email. Please try again.' });
        }

        res.status(201).json({ success: true, message: 'OTP sent to your email', otpId: result.insertId });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ success: false, message: 'Registration failed' });
    }
};

export const verifyOtp = async (req, res) => {
    try {
        const { otpId, otp } = req.body;

        if (!otpId || !otp) {
            return res.status(400).json({ success: false, message: 'OTP ID and OTP are required' });
        }

        const [otps] = await db.query(
            'SELECT * FROM otps WHERE otp_id = ? AND otp = ? AND action = ? AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)',
            [otpId, otp, 'userverification']
        );

        if (otps.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        const record = otps[0];

        const [existing] = await db.query('SELECT user_id FROM users WHERE email = ?', [record.email]);
        if (existing.length > 0) {
            await db.query('DELETE FROM otps WHERE otp_id = ?', [otpId]);
            return res.status(409).json({ success: false, message: 'Account already verified. Please log in.' });
        }

        await db.query(
            'INSERT INTO users (first_name, last_name, email, phone, role, password_hash, location) VALUES (?,?,?,?,?,?,?)',
            [record.first_name, record.last_name, record.email, record.phone, record.role, record.password_hash, record.location]
        );

        await db.query('DELETE FROM otps WHERE email = ? AND action = ?', [record.email, 'userverification']);

        res.status(201).json({ success: true, message: 'Account verified successfully. You can now log in.' });
    } catch (error) {
        console.error('Verify OTP error:', error);
        res.status(500).json({ success: false, message: 'OTP verification failed' });
    }
};

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const [users] = await db.query(
            'SELECT user_id, first_name, last_name, email, phone, role, password_hash, location FROM users WHERE email = ?',
            [email]
        );

        if (users.length === 0) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = generateToken(user.user_id, user.role);
        setCookieToken(res, token);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: {
                id: user.user_id,
                first_name: user.first_name,
                last_name: user.last_name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                location: user.location,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Login failed' });
    }
};

export const logout = (req, res) => {
    res.clearCookie('token', { httpOnly: true, sameSite: 'strict' });
    res.status(200).json({ success: true, message: 'Logged out successfully' });
};

export const getMe = (req, res) => {
    const u = req.user;
    res.status(200).json({
        success: true,
        user: {
            id: u.user_id,
            first_name: u.first_name,
            last_name: u.last_name,
            email: u.email,
            phone: u.phone,
            role: u.role,
            location: u.location,
        },
    });
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ success: false, message: 'Email is required' });

        const [users] = await db.query('SELECT user_id FROM users WHERE email = ?', [email]);
        if (users.length > 0) {
            const otp = Math.floor(100000 + Math.random() * 900000).toString();
            await db.query('DELETE FROM otps WHERE email = ? AND action = ?', [email, 'passwordreset']);
            await db.query(
                'INSERT INTO otps (email, otp, action) VALUES (?,?,?)',
                [email, otp, 'passwordreset']
            );
            await sendOtpMail(email, otp, 'passwordreset');
        }

        res.status(200).json({ success: true, message: 'If that email is registered, an OTP has been sent.' });
    } catch (error) {
        console.error('Forgot password error:', error);
        res.status(500).json({ success: false, message: 'Failed to process request' });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword || newPassword.length < 8) {
            return res.status(400).json({ success: false, message: 'Email, OTP, and new password (min 8 chars) are required' });
        }

        const [otps] = await db.query(
            'SELECT * FROM otps WHERE email = ? AND otp = ? AND action = ? AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)',
            [email, otp, 'passwordreset']
        );

        if (otps.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid or expired OTP' });
        }

        const passwordHash = await bcrypt.hash(newPassword, 12);
        await db.query('UPDATE users SET password_hash = ? WHERE email = ?', [passwordHash, email]);
        await db.query('DELETE FROM otps WHERE email = ? AND action = ?', [email, 'passwordreset']);

        res.status(200).json({ success: true, message: 'Password reset successfully. You can now log in.' });
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ success: false, message: 'Password reset failed' });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { first_name, last_name, phone, location } = req.body;
        const userId = req.user.user_id;

        if (!first_name || !last_name || !phone || !location) {
            return res.status(400).json({ success: false, message: 'First name, last_name, phone, and location are required' });
        }

        await db.query(
            'UPDATE users SET first_name = ?, last_name = ?, phone = ?, location = ? WHERE user_id = ?',
            [first_name, last_name, phone, location, userId]
        );

        res.status(200).json({ success: true, message: 'Profile updated successfully' });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
};