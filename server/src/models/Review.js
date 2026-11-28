const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true, index: true },
    reviewer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    reviewee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: "", maxlength: 1000, trim: true },
    
    // Category ratings for detailed feedback
    categoryRatings: {
      communication: { type: Number, min: 1, max: 5 },
      expertise: { type: Number, min: 1, max: 5 },
      punctuality: { type: Number, min: 1, max: 5 },
      helpfulness: { type: Number, min: 1, max: 5 },
    },
    
    // Moderation
    isModerated: { type: Boolean, default: false },
    moderatedAt: { type: Date },
    moderatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    
    // Soft delete support
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
    
    // Response from reviewee
    response: {
      text: { type: String, maxlength: 500, trim: true },
      respondedAt: { type: Date },
    },
  },
  { 
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// Compound indexes
reviewSchema.index({ reviewee: 1, rating: -1, createdAt: -1 });
reviewSchema.index({ reviewer: 1, createdAt: -1 });
reviewSchema.index({ session: 1 }, { unique: true, partialFilterExpression: { isDeleted: false } }); // One review per session
reviewSchema.index({ reviewee: 1, isDeleted: 1 });

// Virtual for checking if review can be edited (within 24 hours)
reviewSchema.virtual('canEdit').get(function() {
  const dayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  return this.createdAt > dayAgo;
});

// Soft delete method
reviewSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Add response method
reviewSchema.methods.addResponse = async function(responseText) {
  this.response = {
    text: responseText,
    respondedAt: new Date(),
  };
  return this.save();
};

// Query helper
reviewSchema.query.active = function() {
  return this.where({ isDeleted: { $ne: true } });
};

// Static method to calculate average rating for a user
reviewSchema.statics.calculateAverageRating = async function(userId) {
  const result = await this.aggregate([
    { $match: { reviewee: userId, isDeleted: false } },
    { $group: {
      _id: null,
      averageRating: { $avg: '$rating' },
      totalReviews: { $sum: 1 },
      ratingDistribution: {
        $push: '$rating'
      }
    }}
  ]);
  
  if (result.length === 0) {
    return { averageRating: 0, totalReviews: 0 };
  }
  
  const data = result[0];
  const distribution = [1, 2, 3, 4, 5].map(star => ({
    star,
    count: data.ratingDistribution.filter(r => r === star).length
  }));
  
  return {
    averageRating: Math.round(data.averageRating * 10) / 10, // Round to 1 decimal
    totalReviews: data.totalReviews,
    distribution,
  };
};

module.exports = mongoose.model("Review", reviewSchema);
