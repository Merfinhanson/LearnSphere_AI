import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { getStudentCredentials, studentExists } from '../storage/studentCredentials.js';

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    process.env.JWT_SECRET || 'your_jwt_secret_key',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
};

// Mock users for development/testing without MongoDB
const MOCK_USERS = {
  'teacher@example.com': {
    id: '507f1f77bcf86cd799439011',
    email: 'teacher@example.com',
    password: 'password123',
    role: 'teacher',
    name: 'Azimullah',
  },
  'student@example.com': {
    id: '507f1f77bcf86cd799439012',
    email: 'student@example.com',
    password: 'password123',
    role: 'student',
    name: 'Jane Student',
  },
  'merfin22@student.com': {
    id: '507f1f77bcf86cd799439020',
    email: 'merfin22@student.com',
    password: 'merfin22',
    role: 'student',
    name: 'Merfin',
  },
  'john.doe@learnsphere.ai': {
    id: '507f1f77bcf86cd799439013',
    email: 'john.doe@learnsphere.ai',
    password: 'Demo@123456',
    role: 'student',
    name: 'John Doe',
  },
  // Note: fmerfinhanson@gmail.com is now a real database user, not a mock user
};

export const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validation
    if (!email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, and role are required',
        code: 'MISSING_FIELDS',
      });
    }

    if (!['teacher', 'student'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be teacher or student.',
        code: 'INVALID_ROLE',
      });
    }

    // Try database first, fall back to mock users and student credentials
    let user = null;
    let isDbUser = false;
    
    try {
      user = await User.findOne({ email }).select('+password');
      if (user) {
        isDbUser = true;
        console.log(`Found database user: ${user.email} (${user.role})`);
      }
    } catch (dbError) {
      console.log('Database unavailable, using mock users and student credentials for testing');
    }

    // Only check mock users if no database user found
    if (!user && MOCK_USERS[email]) {
      user = MOCK_USERS[email];
      console.log(`Using mock user: ${email}`);
    } else if (!user && studentExists(email)) {
      // Check dynamically created student credentials
      user = getStudentCredentials(email);
      console.log(`Found student credentials for ${email}:`, { id: user.id, name: user.name, email: user.email });
    } else if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    // Check role match
    if (user.role !== role) {
      return res.status(401).json({
        success: false,
        message: `This user is registered as ${user.role}, not ${role}`,
        code: 'ROLE_MISMATCH',
      });
    }

    // Check password (database users use comparePassword, mock users use direct comparison)
    const isPasswordValid = isDbUser && user.comparePassword
      ? await user.comparePassword(password)
      : user.password === password;

    if (!isPasswordValid) {
      console.log(`Password validation failed for ${email} (isDbUser: ${isDbUser})`);
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
        code: 'INVALID_CREDENTIALS',
      });
    }

    // Generate token
    const token = generateToken(user.id || user._id, user.role);

    // Remove password from response
    const userResponse = {
      id: user.id || user._id,
      email: user.email,
      role: user.role,
      name: user.name || '',
      rollNumber: user.rollNumber || '', // Include rollNumber in response
    };

    return res.status(200).json({
      success: true,
      data: {
        token,
        role: user.role,
        user: userResponse,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  }
};

export const signup = async (req, res) => {
  try {
    const { email, password, role, name, rollNumber } = req.body;

    // Validation
    if (!email || !password || !role || !name) {
      return res.status(400).json({
        success: false,
        message: 'Email, password, role, and name are required',
        code: 'MISSING_FIELDS',
      });
    }

    if (!['teacher', 'student'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be teacher or student.',
        code: 'INVALID_ROLE',
      });
    }

    // Email validation
    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Please enter a valid email address',
        code: 'INVALID_EMAIL',
      });
    }

    // Password validation
    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
        code: 'WEAK_PASSWORD',
      });
    }

    try {
      // Check if user exists in database
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered',
          code: 'EMAIL_EXISTS',
        });
      }

      // Create user data
      const userData = {
        email: email.toLowerCase().trim(),
        password,
        role,
        name: name.trim(),
      };

      // Add rollNumber for students if provided
      if (role === 'student' && rollNumber && rollNumber.trim()) {
        userData.rollNumber = rollNumber.trim();
      }

      // Create user
      const user = new User(userData);
      await user.save();

      // Generate token
      const token = generateToken(user._id, user.role);

      // Remove password from response
      const userResponse = {
        id: user._id,
        email: user.email,
        role: user.role,
        name: user.name,
        rollNumber: user.rollNumber || '',
      };

      return res.status(201).json({
        success: true,
        message: 'Account created successfully',
        data: {
          token,
          role: user.role,
          user: userResponse,
        },
      });
    } catch (dbError) {
      console.error('Database error during signup:', dbError);
      
      // Handle duplicate key error
      if (dbError.code === 11000) {
        return res.status(400).json({
          success: false,
          message: 'Email already registered',
          code: 'EMAIL_EXISTS',
        });
      }

      // Handle validation errors
      if (dbError.name === 'ValidationError') {
        const errors = Object.values(dbError.errors).map(err => err.message);
        return res.status(400).json({
          success: false,
          message: errors.join(', '),
          code: 'VALIDATION_ERROR',
        });
      }

      throw dbError; // Re-throw if not handled
    }
  } catch (error) {
    console.error('Signup error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
    });
  }
};

export default { login, signup };
