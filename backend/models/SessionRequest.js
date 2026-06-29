const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    preferredSlot: {
      type: Date,
      required: true,
    },
    message: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Started', 'Declined', 'Completed'],
      default: 'Pending',
    },
    facultyNote: {
      type: String,
      default: '',
    },
    actualSlot: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

sessionSchema.index({ student: 1 });
sessionSchema.index({ instructor: 1 });
sessionSchema.index({ status: 1 });

module.exports = mongoose.model('SessionRequest', sessionSchema);
