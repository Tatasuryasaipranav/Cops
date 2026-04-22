// config/dbSetup.js — Creates DB, runs schema, seeds data
'use strict';

const path   = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql  = require('mysql2/promise');
const fs     = require('fs');
const bcrypt = require('bcryptjs');

const cfg = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  multipleStatements: true,
  connectTimeout: 15000,
};

const DB = process.env.DB_NAME || 'cops_db';

async function setup() {
  let conn;
  console.log('\n🔧  COPS v3 — Database Setup\n');

  try {
    conn = await mysql.createConnection(cfg);
    console.log('✅  MySQL connected');

    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${DB}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    await conn.query(`USE \`${DB}\``);
    console.log(`✅  Database "${DB}" ready`);

    // Load schema
    const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await conn.query(sql);
    console.log('✅  Schema applied');

    // Seed reference data
    await conn.query(`INSERT IGNORE INTO states (state_id,name,code) VALUES
      (1,'Telangana','TGA'),(2,'Andhra Pradesh','AP'),(3,'Karnataka','KA'),
      (4,'Maharashtra','MH'),(5,'Delhi','DL'),(6,'Tamil Nadu','TN'),(7,'Uttar Pradesh','UP')`);

    await conn.query(`INSERT IGNORE INTO districts (district_id,state_id,name) VALUES
      (1,1,'Hyderabad'),(2,1,'Rangareddy'),(3,1,'Medchal'),(4,2,'Visakhapatnam')`);

    await conn.query(`INSERT IGNORE INTO zones (zone_id,district_id,name) VALUES
      (1,1,'North Zone'),(2,1,'South Zone'),(3,2,'West Zone')`);

    await conn.query(`INSERT IGNORE INTO police_stations (ps_id,zone_id,name,address,phone,email,areas_of_control,status) VALUES
      (1,1,'Begumpet PS','Plot 12 Begumpet Hyderabad','040-27903500','begumpet@ts.gov.in','Begumpet,Ameerpet,SR Nagar','active'),
      (2,1,'Jubilee Hills PS','Road No 36 Jubilee Hills','040-23556789','jubilee@ts.gov.in','Jubilee Hills,Banjara Hills','active'),
      (3,2,'Mehdipatnam PS','Mehdipatnam X Roads','040-24551234','mehdi@ts.gov.in','Mehdipatnam,Tolichowki','active')`);

    await conn.query(`INSERT IGNORE INTO departments (dept_id,ps_id,dept_type) VALUES
      (1,1,'law_order'),(2,1,'traffic'),(3,1,'cybercrime'),
      (4,2,'law_order'),(5,2,'women_protection')`);

    // Hash passwords
    const h = (p) => bcrypt.hash(p, 12);
    const [hAdmin, hOff, hTI, hMag, hCit] = await Promise.all([
      h('Admin@1234'),
      h('Officer@1234'),
      h('Traffic@1234'),
      h('Mag@1234'),
      h('Citizen@1234')
    ]);

    // ✅ FIXED HERE (officer_rank)
    const uq = `INSERT IGNORE INTO users
      (id,name,email,password,role,status,badge_id,ps_id,dept_id,officer_rank,state_id,court_name)
      VALUES ?`;

    await conn.query(uq, [[
      [1,'System Administrator','admin@cops.gov.in',   hAdmin, 'admin',              'APPROVED','ADMIN-001',null,null,'Commissioner',   null, null],
      [2,'Rajesh Kumar',        'sho@begumpet.gov.in', hOff,   'sho',                'APPROVED','SHO-001',  1,   1,   'Inspector',      null, null],
      [3,'Priya Sharma',        'priya@begumpet.gov.in',hOff,  'officer',            'APPROVED','OFF-001',  1,   1,   'Sub Inspector',  null, null],
      [4,'Venkat Rao',          'venkat@traffic.gov.in',hTI,   'traffic_inspector',  'APPROVED','TI-001',   1,   2,   'Tr. Inspector',  null, null],
      [5,'Anita Sharma',        'mag@courts.gov.in',   hMag,   'magistrate',         'APPROVED','MAG-001',  null,null,null,             null, 'City Civil Court Hyderabad'],
      [6,'Ramesh Reddy',        'citizen@example.com', hCit,   'citizen',            'APPROVED',null,       null,null,null,             1,    null],
    ]]);

    // Sample data
    await conn.query(`INSERT IGNORE INTO complaints
      (complaint_id,ps_id,complainant_id,description,location,crime_type,status) VALUES
      (1,1,6,'Mobile stolen near metro station','Ameerpet Metro','theft','pending'),
      (2,1,6,'Online banking fraud Rs 50000','Jubilee Hills','cybercrime','fir_filed')`);

    await conn.query(`INSERT IGNORE INTO firs
      (fir_id,fir_number,complaint_id,officer_id,ps_id,sections,accused_name,description,status) VALUES
      (1,'FIR-2026-00001',2,3,1,'420 IPC,66C IT Act','Unknown Cyber Criminal','Victim received phishing link','investigating')`);

    await conn.query(`INSERT IGNORE INTO criminals
      (criminal_id,name,alias,age,gender,state_id,area,offenses,bounty,status) VALUES
      (1,'Mohammed Ali Khan','Chhota Ali',28,'male',1,'Old City','Theft,Robbery',50000,'at_large'),
      (2,'Ravi Kumar','Don Ravi',35,'male',4,'Mumbai','Extortion',200000,'arrested')`);

    await conn.query(`INSERT IGNORE INTO traffic_challans
      (challan_id,challan_number,officer_id,ps_id,vehicle_reg,driver_name,violation_type,fine_amount,location,status) VALUES
      (1,'TC-2026-00001',4,1,'TS09EA1234','Suresh Babu','over_speeding',1000,'PVNR Expressway','unpaid')`);

    await conn.query(`INSERT IGNORE INTO warrants
      (warrant_id,fir_id,accused_name,requested_by,status) VALUES
      (1,1,'Unknown Cyber Criminal',3,'pending')`);

    await conn.query(`INSERT IGNORE INTO license_applications
      (app_id,citizen_id,license_type,details,status) VALUES
      (1,6,'loudspeaker','Ganesh Chaturthi celebration','pending')`);

    console.log('✅  Sample data seeded\n');

    console.log('═══════════════════════════════════════════');
    console.log('  Setup complete! Start with: node server.js\n');

    console.log('  Login credentials:');
    console.log('  admin@cops.gov.in    / Admin@1234');
    console.log('  sho@begumpet.gov.in  / Officer@1234');
    console.log('  priya@begumpet.gov.in/ Officer@1234');
    console.log('  venkat@traffic.gov.in/ Traffic@1234');
    console.log('  mag@courts.gov.in    / Mag@1234');
    console.log('  citizen@example.com  / Citizen@1234');
    console.log('═══════════════════════════════════════════\n');

  } catch (err) {
    console.error('\n❌  Setup failed:', err.message);
    if (err.code === 'ER_ACCESS_DENIED_ERROR') console.error('→ Wrong DB credentials');
    if (err.code === 'ECONNREFUSED') console.error('→ MySQL not running');
    process.exit(1);
  } finally {
    if (conn) await conn.end();
  }
}

setup();