import mongoose from 'mongoose';

export const STATUS_OPTIONS = [
  'Applied',
  'Online Assessment',
  'Interview',
  'Offer',
  'Rejected',
];

export const JOB_TYPES = ['Internship', 'Full-Time', 'Contract'];

const applicationSchema = new mongoose.Schema(
  {
    company: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
      maxlength: [100, 'Company name cannot exceed 100 characters'],
    },
    role: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [100, 'Role title cannot exceed 100 characters'],
    },
    jobType: {
      type: String,
      enum: {
        values: JOB_TYPES,
        message: '{VALUE} is not a valid job type',
      },
      default: 'Internship',
    },
    status: {
      type: String,
      enum: {
        values: STATUS_OPTIONS,
        message: '{VALUE} is not a valid application status',
      },
      default: 'Applied',
    },
    appliedDate: {
      type: Date,
      default: Date.now,
    },
    jobUrl: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || /^https?:\/\/.+/i.test(v),
        message: 'Job URL must start with http:// or https://',
      },
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
      default: '',
    },
  },
  { timestamps: true }
);

// Index for faster filtering and sorting
applicationSchema.index({ status: 1, appliedDate: -1 });

export default mongoose.model('Application', applicationSchema);