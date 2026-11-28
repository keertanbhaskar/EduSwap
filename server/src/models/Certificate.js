const mongoose = require("mongoose");
const crypto = require("crypto");

const certificateSchema = new mongoose.Schema(
  {
    session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true, index: true },
    // Who the certificate was issued to (student or mentor). Keep `student`/`mentor`
    // fields for backwards compatibility, but allow them to be empty depending
    // on the certificate type. Use `recipient` as the canonical recipient ref.
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    mentor: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    certificateType: { type: String, enum: ["student", "mentor", "course"], default: "student", index: true },
    skill: { type: String, required: true, trim: true, maxlength: 100 },
    verificationCode: { type: String, unique: true, uppercase: true },
    verificationHash: { type: String, unique: true }, // HMAC for tamper detection
    pdfUrl: { type: String, default: "", trim: true },
    issuedAt: { type: Date, default: Date.now, index: true },
    
    // Revocation support
    isRevoked: { type: Boolean, default: false, index: true },
    revokedAt: { type: Date },
    revokedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    revokedReason: { type: String, trim: true, maxlength: 500 },
    
    // Soft delete support
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date },
  },
  { 
    timestamps: true,
    optimisticConcurrency: true,
  }
);

// Compound indexes
certificateSchema.index({ recipient: 1, certificateType: 1, createdAt: -1 });
certificateSchema.index({ skill: 1, certificateType: 1 });
certificateSchema.index({ isRevoked: 1, isDeleted: 1 });
certificateSchema.index({ verificationCode: 1, isRevoked: 1 }); // For public verification

// Pre-save: Generate verification code and HMAC
certificateSchema.pre("save", function (next) {
  if (!this.verificationCode) {
    this.verificationCode = crypto.randomBytes(8).toString("hex").toUpperCase();
  }
  
  if (!this.verificationHash && this.verificationCode) {
    // Generate HMAC for tamper detection
    const secret = process.env.CERTIFICATE_HMAC_SECRET || 'default-secret-change-in-production';
    this.verificationHash = crypto
      .createHmac('sha256', secret)
      .update(`${this.verificationCode}:${this.recipient}:${this.skill}`)
      .digest('hex');
  }
  
  next();
});

// Method to verify certificate authenticity
certificateSchema.methods.verifyAuthenticity = function() {
  const secret = process.env.CERTIFICATE_HMAC_SECRET || 'default-secret-change-in-production';
  const expectedHash = crypto
    .createHmac('sha256', secret)
    .update(`${this.verificationCode}:${this.recipient}:${this.skill}`)
    .digest('hex');
    
  return this.verificationHash === expectedHash;
};

// Method to revoke certificate
certificateSchema.methods.revoke = async function(revokedBy, reason) {
  this.isRevoked = true;
  this.revokedAt = new Date();
  this.revokedBy = revokedBy;
  this.revokedReason = reason;
  return this.save();
};

// Soft delete method
certificateSchema.methods.softDelete = async function() {
  this.isDeleted = true;
  this.deletedAt = new Date();
  return this.save();
};

// Query helper
certificateSchema.query.active = function() {
  return this.where({ isDeleted: { $ne: true }, isRevoked: { $ne: true } });
};

// Static method for public verification
certificateSchema.statics.verifyByCode = async function(code) {
  const cert = await this.findOne({
    verificationCode: code.toUpperCase(),
    isDeleted: false,
  }).populate('recipient', 'name email');
  
  if (!cert) {
    return { valid: false, reason: 'Certificate not found' };
  }
  
  if (cert.isRevoked) {
    return { 
      valid: false, 
      reason: 'Certificate has been revoked',
      revokedAt: cert.revokedAt,
      revokedReason: cert.revokedReason,
    };
  }
  
  if (!cert.verifyAuthenticity()) {
    return { valid: false, reason: 'Certificate authenticity check failed' };
  }
  
  return {
    valid: true,
    certificate: {
      recipient: cert.recipient.name,
      skill: cert.skill,
      type: cert.certificateType,
      issuedAt: cert.issuedAt,
      verificationCode: cert.verificationCode,
    }
  };
};

module.exports = mongoose.model("Certificate", certificateSchema);
