/**
 * Migration: Add soft delete fields to existing collections
 * Created: 2026-11-13
 */

const mongoose = require('mongoose');

module.exports = {
  /**
   * Add isDeleted and deletedAt fields to collections that need soft delete support
   */
  async up() {
    console.log('Adding soft delete fields...');
    
    const collections = ['requests', 'sessions', 'certificates', 'notifications', 'reviews'];
    
    for (const collectionName of collections) {
      console.log(`  Processing ${collectionName}...`);
      
      const collection = mongoose.connection.collection(collectionName);
      
      // Check if collection exists
      const exists = await mongoose.connection.db.listCollections({ name: collectionName }).hasNext();
      
      if (!exists) {
        console.log(`    ⚠️  Collection ${collectionName} doesn't exist yet, skipping`);
        continue;
      }
      
      // Add isDeleted: false to all existing documents
      const result = await collection.updateMany(
        { isDeleted: { $exists: false } },
        { $set: { isDeleted: false } }
      );
      
      console.log(`    ✅ Updated ${result.modifiedCount} documents in ${collectionName}`);
    }
    
    console.log('✅ Soft delete fields migration completed');
  },

  /**
   * Remove soft delete fields (rollback)
   */
  async down() {
    console.log('Removing soft delete fields...');
    
    const collections = ['requests', 'sessions', 'certificates', 'notifications', 'reviews'];
    
    for (const collectionName of collections) {
      console.log(`  Processing ${collectionName}...`);
      
      const collection = mongoose.connection.collection(collectionName);
      
      const exists = await mongoose.connection.db.listCollections({ name: collectionName }).hasNext();
      
      if (!exists) {
        console.log(`    ⚠️  Collection ${collectionName} doesn't exist, skipping`);
        continue;
      }
      
      const result = await collection.updateMany(
        {},
        { $unset: { isDeleted: '', deletedAt: '', deletedBy: '' } }
      );
      
      console.log(`    ✅ Updated ${result.modifiedCount} documents in ${collectionName}`);
    }
    
    console.log('✅ Rollback completed');
  },
};
