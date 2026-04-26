const User = require('../SchemaModels/user');

const requireDbUser = async (req, res, next) => {
  const { firebaseUid } = req.firebaseUser;

  const user = await User.findOne({ firebaseUid });

  if (!user) {
    return res.status(403).json({
      success: false,
      message: 'User not synced. Call /api/user/sync first.'
    });
  }

  req.user = {
    id: user._id.toString(),
    role: user.role,
    email: user.email,
    name: user.name,
  };

  next();
};

module.exports = requireDbUser;
