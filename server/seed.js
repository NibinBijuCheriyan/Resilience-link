import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { supabase } from './lib/supabase.js';

dotenv.config({ path: '../.env' });

async function seed() {
  console.log('🌱 Seeding database...\n');

  // Create admins table if needed (this will fail silently if RLS prevents it)
  // You should create tables via Supabase Dashboard SQL Editor instead.

  // Check if admin already exists
  const { data: existing } = await supabase
    .from('admins')
    .select('id')
    .eq('username', 'admin')
    .limit(1);

  if (existing && existing.length > 0) {
    console.log('✅ Admin user already exists. Skipping.\n');
    return;
  }

  // Create default admin
  const passwordHash = await bcrypt.hash('admin123', 10);

  const { data, error } = await supabase
    .from('admins')
    .insert([{
      username: 'admin',
      password_hash: passwordHash
    }])
    .select();

  if (error) {
    console.error('❌ Seed failed:', error.message);
    console.log('\n📋 Make sure you created the tables first!');
    console.log('   Run the SQL from supabase-schema.sql in your Supabase Dashboard.\n');
    return;
  }

  console.log('✅ Default admin created:');
  console.log('   Username: admin');
  console.log('   Password: admin123\n');

  // Seed some sample reports
  const sampleReports = [
    {
      name: 'Rahul Sharma',
      latitude: 12.9716,
      longitude: 77.5946,
      address: 'MG Road, Bangalore',
      incident_type: 'flood',
      description: 'Heavy waterlogging near MG Road metro station. Water level rising rapidly.',
      priority: 'high',
      status: 'pending',
      source: 'app'
    },
    {
      name: 'Priya Nair',
      latitude: 12.9352,
      longitude: 77.6245,
      address: 'Koramangala, Bangalore',
      incident_type: 'medical',
      description: 'Elderly person collapsed near bus stop. Needs immediate medical attention.',
      priority: 'high',
      status: 'in_progress',
      source: 'app'
    },
    {
      name: 'Anonymous',
      latitude: 12.9783,
      longitude: 77.6408,
      address: 'Indiranagar, Bangalore',
      incident_type: 'fire',
      description: 'Small fire spotted in abandoned building on 12th Main.',
      priority: 'medium',
      status: 'pending',
      source: 'sms'
    },
    {
      name: 'Vikram Patel',
      latitude: 13.0285,
      longitude: 77.5869,
      address: 'Hebbal, Bangalore',
      incident_type: 'accident',
      description: 'Multi-vehicle collision on Hebbal flyover. Traffic completely blocked.',
      priority: 'high',
      status: 'pending',
      source: 'app'
    },
    {
      name: 'SMS: +919876543210',
      latitude: 12.9611,
      longitude: 77.6387,
      address: 'HSR Layout, Bangalore',
      incident_type: 'storm',
      description: 'Trees fallen across main road. Power lines down.',
      priority: 'medium',
      status: 'resolved',
      source: 'sms'
    }
  ];

  const { data: reports, error: reportError } = await supabase
    .from('reports')
    .insert(sampleReports)
    .select();

  if (reportError) {
    console.error('❌ Sample reports seed failed:', reportError.message);
  } else {
    console.log(`✅ ${reports.length} sample reports created.\n`);
  }
}

seed().catch(console.error);
