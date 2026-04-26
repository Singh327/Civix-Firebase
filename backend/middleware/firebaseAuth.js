const admin = require('../firebaseAdmin');
const User = require('../SchemaModels/user');

const firebaseAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      message: 'No token provided'
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    // 1️⃣ Verify Firebase token ONLY
    const decodedToken = await admin.auth().verifyIdToken(token);

    // 2️⃣ Attach Firebase identity (NO DB CHECK)
    req.firebaseUser = {
      firebaseUid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name || '',
    };

    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid Firebase token',
      error: error.message
    });
  }
};

module.exports = firebaseAuth;
