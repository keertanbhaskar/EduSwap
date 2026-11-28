/**
 * Migration: Set expiry dates for existing pending requests
 * Created: 2026-11-13
 */

const mongoose = require('mongoose');

module.exports = {
  /**
   * Add expiry dates to existing pending requests (30 days from created)
   */
  async up() {
    console.log('Setting expiry dates for pending requests...');
    
    const Request = mongoose.model('Request');
    
    const requests = await Request.find({
      status: 'pending',
      expiresAt: { $exists: false }
    });
    
    console.log(`Found ${requests.length} requests without expiry`);
    
    let updated = 0;
    
    for (const request of requests) {
      const expiryDate = new Date(request.createdAt);
      expiryDate.setDate(expiryDate.getDate() + 30); // 30 days from creation
      
      await Request.updateOne(
        { _id: request._id },
        { $set: { expiresAt: expiryDate } }
      );
      
      updated++;
    }
    
    console.log(`✅ Set expiry for ${updated} requests`);
  },

  /**
   * Remove expiry dates
   */
  async down() {
    console.log('Removing expiry dates from requests...');
    
    const Request = mongoose.model('Request');
    const result = await Request.updateMany(
      {},
      { $unset: { expiresAt: '' } }
    );
    
    console.log(`✅ Removed expiry from ${result.modifiedCount} requests`);
  },
};
