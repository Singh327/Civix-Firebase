const express = require('express');
const router = express.Router();
const admin = require('../firebaseAdmin');
const User = require('../SchemaModels/user');

router.post('/sync', async (req, res) => {
  try {
    // 1️⃣ Get Firebase token
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'No token provided',
      });
    }

    const token = authHeader.split(' ')[1];

    // 2️⃣ Verify token
    const decoded = await admin.auth().verifyIdToken(token);

    // 3️⃣ Find or create user
    let user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        email: decoded.email,
        name: req.body.name || 'User',
        location: req.body.location,
        latitude: req.body.latitude,
        longitude: req.body.longitude,
        role: req.body.role || 'citizen',
        status: 'active',
      });
    }

    // 4️⃣ RETURN DATA FROM `user` (NOT RANDOM VARS)
    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        location: user.location,
      },
    });

  } catch (err) {
    console.error('USER SYNC ERROR:', err);
    return res.status(500).json({
      success: false,
      message: 'User sync failed',
    });
  }
});

module.exports = router;
