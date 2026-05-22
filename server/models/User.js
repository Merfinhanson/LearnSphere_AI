import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Invalid email format',
      ],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false, // Don't return password by default
    },
    role: {
      type: String,
      enum: ['teacher', 'student'],
      required: true,
    },
    name: {
      type: String,
      default: '',
    },
    rollNumber: {
      type: String,
      default: '',
      sparse: true, // Allow multiple null/empty values, but unique non-empty values
    },
    // Additional student fields
    class: {
      type: String,
      default: '',
    },
    section: {
      type: String,
      default: '',
    },
    // Performance tracking
    totalEvaluations: {
      type: Number,
      default: 0,
    },
    averageScore: {
      type: Number,
      default: 0,
    },
    lastEvaluationDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  },
);

// Create compound index for rollNumber (unique when not empty)
userSchema.index({ rollNumber: 1 }, { 
  unique: true, 
  partialFilterExpression: { rollNumber: { $ne: '' } }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to find student by roll number
userSchema.statics.findStudentByRollNumber = async function (rollNumber) {
  if (!rollNumber || rollNumber.trim() === '') return null;
  return this.findOne({ 
    role: 'student', 
    rollNumber: rollNumber.trim() 
  });
};

export default mongoose.model('User', userSchema);
