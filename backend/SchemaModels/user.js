const mongoose = require('mongoose');


const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  
  role: {
    type: String,
    enum: ['citizen', 'official', 'volunteer', 'admin'],
    default: 'citizen'
  },
  location: {
    type: String,
    trim: true
  },
  coordinates: {
    latitude: Number,
    longitude: Number
  },
  locationUpdatedAt: Date,
  isVerified: {
    type: Boolean,
    default: false
  },
  
  profile_photo_url: {
    type: String,
    trim: true
  },
  profile_photo_public_id: {
    type: String,
    trim: true
  },
  firebaseUid: {
  type: String,
  required: true,
  unique: true
}
}, {
  timestamps: true
});






userSchema.methods.toSafeObject = function() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    location: this.location,
    isVerified: this.isVerified,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt
  };
};

userSchema.methods.toJSON = function() {
  return this.toSafeObject();
};

module.exports = mongoose.model('User', userSchema);
