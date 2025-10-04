import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 50
  },
  email: { 
    type: String, 
    unique: true, 
    required: true,
    lowercase: true,
    trim: true
  },
  password: { 
    type: String, 
    required: function() {
      return !this.googleId; // Password not required for Google OAuth users
    },
    minlength: 6
  },
  avatar: {
    type: String,
    default: null
  },
  googleId: {
    type: String,
    unique: true,
    sparse: true // Allows multiple null values
  },
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  resetPasswordToken: String,
  resetPasswordExpires: Date,
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  lastLogin: {
    type: Date,
    default: Date.now
  },
  loginCount: {
    type: Number,
    default: 0
  },
  analyses: [{
    imagePath: String,
    condition: String,
    confidence: Number,
    severity: String,
    care: String,
    warning: String,
    createdAt: { type: Date, default: Date.now }
  }],
  points: {
    type: Number,
    default: 0
  },
  phone: String,
  gender: String,
  dateOfBirth: Date,
  address: {
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  }
}, {
  timestamps: true // Adds createdAt and updatedAt fields
});

// Index for better performance
userSchema.index({ email: 1 });
userSchema.index({ googleId: 1 });

// Virtual for user's initials
userSchema.virtual('initials').get(function() {
  return this.name ? this.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U';
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', { virtuals: true });

const User = mongoose.model("User", userSchema);
export default User;
