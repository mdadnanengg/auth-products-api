import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';

// Register new user
export const register = async (req, res) => {
    try {
        const { username, email, mobileNumber, password, confirmPassword } = req.body;

        // Validation
        if (!username || !email || !mobileNumber || !password || !confirmPassword) {
            return res.status(400).json({ 
                success: false, 
                message: 'All fields are required' 
            });
        }

        // JSON can also carry objects and numbers; only text is accepted here
        if ([username, email, mobileNumber, password].some((value) => typeof value !== 'string')) {
            return res.status(400).json({
                success: false,
                message: 'All fields must be text'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: 'Passwords do not match'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: 'Password must be at least 6 characters long'
            });
        }

        // Create new user (password will be hashed automatically by pre-save hook)
        const user = new User({
            username,
            email,
            mobileNumber,
            password
        });

        await user.save();

        // Generate JWT token
        const token = generateToken(user._id);

        res.status(201).json({
            success: true,
            message: 'Registration successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        // 11000 is MongoDB's duplicate key error, raised by the unique indexes on email and username
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'User with this email or username already exists'
            });
        }

        // The schema rejected a value, for example an email with no @
        if (error.name === 'ValidationError') {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error('Registration error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during registration' 
        });
    }
};

// Login user
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Validation
        if (!username || !password) {
            return res.status(400).json({ 
                success: false, 
                message: 'Username and password are required' 
            });
        }

        // Without this check a JSON object such as {"$ne": null} would be used as a query condition
        if (typeof username !== 'string' || typeof password !== 'string') {
            return res.status(400).json({
                success: false,
                message: 'Username and password must be text'
            });
        }

        // Find user by username or email (emails are stored in lowercase)
        const user = await User.findOne({
            $or: [{ username }, { email: username.toLowerCase() }]
        });

        if (!user) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        // Compare password using bcrypt
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json({ 
                success: false, 
                message: 'Invalid credentials' 
            });
        }

        // Generate JWT token
        const token = generateToken(user._id);

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error during login' 
        });
    }
};

// Get current user profile
export const getProfile = async (req, res) => {
    try {
        res.status(200).json({
            success: true,
            user: req.user
        });
    } catch (error) {
        console.error('Profile error:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Server error' 
        });
    }
};
