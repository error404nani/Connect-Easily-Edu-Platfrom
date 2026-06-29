const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    askedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    courseRef: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['open', 'answered', 'closed'],
      default: 'open',
    },
    response: {
      text: { type: String, default: '' },
      respondedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      respondedAt: { type: Date },
    },
  },
  { timestamps: true }
);

inquirySchema.index({ askedBy: 1 });
inquirySchema.index({ status: 1 });
inquirySchema.index({ courseRef: 1 });

module.exports = mongoose.model('Inquiry', inquirySchema);
