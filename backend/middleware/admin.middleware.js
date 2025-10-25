import User from '../models/user.model.js';

// Middleware to check if user is admin
export const requireAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    req.user = user; // Update req.user with full user data
    next();
  } catch (error) {
    console.error('Admin middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// Middleware to check if user is admin or the user themselves (for self-operations)
export const requireAdminOrSelf = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const targetUserId = req.params.id || req.body.userId;

    // Allow if user is admin OR if they're operating on themselves
    if (user.role !== 'admin' && user._id.toString() !== targetUserId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required or can only modify own account.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Admin or self middleware error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};
