/**
 * Migration: Add HMAC verification to existing certificates
 * Created: 2026-11-13
 */

const mongoose = require('mongoose');
const crypto = require('crypto');

module.exports = {
  /**
   * Generate HMAC for all existing certificates
   */
  async up() {
    console.log('Adding HMAC to certificates...');
    
    const Certificate = mongoose.model('Certificate');
    const certificates = await Certificate.find({ verificationHash: { $exists: false } });
    
    console.log(`Found ${certificates.length} certificates without HMAC`);
    
    const secret = process.env.CERTIFICATE_HMAC_SECRET || 'default-secret-change-in-production';
    let updated = 0;
    
    for (const cert of certificates) {
      const hash = crypto
        .createHmac('sha256', secret)
        .update(`${cert.verificationCode}:${cert.recipient}:${cert.skill}`)
        .digest('hex');
      
      await Certificate.updateOne(
        { _id: cert._id },
        { $set: { verificationHash: hash } }
      );
      
      updated++;
    }
    
    console.log(`✅ Added HMAC to ${updated} certificates`);
  },

  /**
   * Remove HMAC fields
   */
  async down() {
    console.log('Removing HMAC from certificates...');
    
    const Certificate = mongoose.model('Certificate');
    const result = await Certificate.updateMany(
      {},
      { $unset: { verificationHash: '' } }
    );
    
    console.log(`✅ Removed HMAC from ${result.modifiedCount} certificates`);
  },
};
