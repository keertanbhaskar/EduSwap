/**
 * Database Migration Utilities
 * 
 * Usage:
 * - Create a new migration in migrations/ folder
 * - Run: node src/utils/migrations.js up
 * - Rollback: node src/utils/migrations.js down
 */

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

// Migration tracking collection
const MigrationSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  appliedAt: { type: Date, default: Date.now },
});

const Migration = mongoose.model('Migration', MigrationSchema);

/**
 * Get all migration files sorted by name
 */
function getMigrationFiles() {
  const migrationsDir = path.join(__dirname, '../migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
    return [];
  }
  
  return fs
    .readdirSync(migrationsDir)
    .filter(file => file.endsWith('.js'))
    .sort();
}

/**
 * Get pending migrations (not yet applied)
 */
async function getPendingMigrations() {
  const allMigrations = getMigrationFiles();
  const appliedMigrations = await Migration.find().select('name');
  const appliedNames = appliedMigrations.map(m => m.name);
  
  return allMigrations.filter(name => !appliedNames.includes(name));
}

/**
 * Run all pending migrations
 */
async function runMigrationsUp() {
  const pending = await getPendingMigrations();
  
  if (pending.length === 0) {
    console.log('✅ No pending migrations');
    return;
  }
  
  console.log(`📦 Found ${pending.length} pending migration(s)`);
  
  for (const filename of pending) {
    try {
      console.log(`⚙️  Running: ${filename}`);
      
      const migrationPath = path.join(__dirname, '../migrations', filename);
      const migration = require(migrationPath);
      
      if (typeof migration.up !== 'function') {
        throw new Error(`Migration ${filename} missing 'up' function`);
      }
      
      await migration.up();
      
      await Migration.create({ name: filename });
      
      console.log(`✅ Completed: ${filename}`);
    } catch (error) {
      console.error(`❌ Failed: ${filename}`);
      console.error(error);
      throw error; // Stop on first error
    }
  }
  
  console.log('✅ All migrations completed');
}

/**
 * Rollback the last migration
 */
async function runMigrationDown() {
  const lastMigration = await Migration.findOne().sort({ appliedAt: -1 });
  
  if (!lastMigration) {
    console.log('✅ No migrations to rollback');
    return;
  }
  
  try {
    console.log(`⚙️  Rolling back: ${lastMigration.name}`);
    
    const migrationPath = path.join(__dirname, '../migrations', lastMigration.name);
    const migration = require(migrationPath);
    
    if (typeof migration.down !== 'function') {
      throw new Error(`Migration ${lastMigration.name} missing 'down' function`);
    }
    
    await migration.down();
    
    await Migration.deleteOne({ _id: lastMigration._id });
    
    console.log(`✅ Rolled back: ${lastMigration.name}`);
  } catch (error) {
    console.error(`❌ Failed to rollback: ${lastMigration.name}`);
    console.error(error);
    throw error;
  }
}

/**
 * Show migration status
 */
async function showStatus() {
  const allMigrations = getMigrationFiles();
  const appliedMigrations = await Migration.find().sort({ appliedAt: 1 });
  const appliedNames = new Set(appliedMigrations.map(m => m.name));
  
  console.log('\n📊 Migration Status:\n');
  
  if (allMigrations.length === 0) {
    console.log('No migrations found');
    return;
  }
  
  allMigrations.forEach(name => {
    const status = appliedNames.has(name) ? '✅' : '⏸️';
    const date = appliedNames.has(name) 
      ? appliedMigrations.find(m => m.name === name)?.appliedAt 
      : null;
    
    console.log(`${status} ${name}${date ? ` (applied: ${date.toLocaleString()})` : ''}`);
  });
  
  console.log(`\nTotal: ${allMigrations.length} | Applied: ${appliedMigrations.length} | Pending: ${allMigrations.length - appliedMigrations.length}\n`);
}

/**
 * Create a new migration file
 */
function createMigration(name) {
  if (!name) {
    console.error('❌ Migration name required');
    console.log('Usage: node src/utils/migrations.js create <name>');
    return;
  }
  
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0];
  const filename = `${timestamp}_${name.replace(/\s+/g, '_')}.js`;
  const migrationsDir = path.join(__dirname, '../migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    fs.mkdirSync(migrationsDir, { recursive: true });
  }
  
  const template = `/**
 * Migration: ${name}
 * Created: ${new Date().toISOString()}
 */

const mongoose = require('mongoose');

module.exports = {
  /**
   * Run the migration
   */
  async up() {
    console.log('Running migration: ${name}');
    
    // Example: Add index
    // const User = mongoose.model('User');
    // await User.collection.createIndex({ email: 1 }, { unique: true });
    
    // Example: Update documents
    // await User.updateMany(
    //   { oldField: { $exists: true } },
    //   { $rename: { oldField: 'newField' } }
    // );
    
    console.log('✅ Migration completed');
  },

  /**
   * Rollback the migration
   */
  async down() {
    console.log('Rolling back migration: ${name}');
    
    // Reverse the changes made in up()
    
    console.log('✅ Rollback completed');
  },
};
`;
  
  const filepath = path.join(migrationsDir, filename);
  fs.writeFileSync(filepath, template);
  
  console.log(`✅ Created migration: ${filename}`);
  console.log(`   Path: ${filepath}`);
}

// CLI interface
if (require.main === module) {
  require('dotenv').config();
  const connectDB = require('../config/db');
  
  const command = process.argv[2];
  const arg = process.argv[3];
  
  (async () => {
    try {
      await connectDB();
      
      switch (command) {
        case 'up':
          await runMigrationsUp();
          break;
        
        case 'down':
          await runMigrationDown();
          break;
        
        case 'status':
          await showStatus();
          break;
        
        case 'create':
          createMigration(arg);
          break;
        
        default:
          console.log('Usage:');
          console.log('  node src/utils/migrations.js up        - Run pending migrations');
          console.log('  node src/utils/migrations.js down      - Rollback last migration');
          console.log('  node src/utils/migrations.js status    - Show migration status');
          console.log('  node src/utils/migrations.js create <name> - Create new migration');
      }
      
      if (command !== 'create') {
        process.exit(0);
      }
    } catch (error) {
      console.error('Migration error:', error);
      process.exit(1);
    }
  })();
}

module.exports = {
  runMigrationsUp,
  runMigrationDown,
  showStatus,
  createMigration,
  getPendingMigrations,
};
