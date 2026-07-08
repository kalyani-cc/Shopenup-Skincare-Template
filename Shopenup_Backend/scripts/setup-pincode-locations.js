const { Pool } = require("pg");

const DEFAULT_PINCODE_SEEDS = [
  { pincode: "400001", latitude: 18.9388, longitude: 72.8354, city: "Mumbai", state: "Maharashtra" },
  { pincode: "400002", latitude: 18.9488, longitude: 72.8454, city: "Mumbai", state: "Maharashtra" },
  { pincode: "110001", latitude: 28.6139, longitude: 77.209, city: "New Delhi", state: "Delhi" },
  { pincode: "560001", latitude: 12.9716, longitude: 77.5946, city: "Bengaluru", state: "Karnataka" },
  { pincode: "560034", latitude: 12.9279, longitude: 77.6271, city: "Bengaluru", state: "Karnataka" },
  { pincode: "600001", latitude: 13.0827, longitude: 80.2707, city: "Chennai", state: "Tamil Nadu" },
  { pincode: "700001", latitude: 22.5726, longitude: 88.3639, city: "Kolkata", state: "West Bengal" },
  { pincode: "411001", latitude: 18.5204, longitude: 73.8567, city: "Pune", state: "Maharashtra" },
  { pincode: "380001", latitude: 23.0225, longitude: 72.5714, city: "Ahmedabad", state: "Gujarat" },
  { pincode: "500001", latitude: 17.385, longitude: 78.4867, city: "Hyderabad", state: "Telangana" },
];

async function main() {
  const connectionString =
    process.argv[2] ||
    process.env.DATABASE_URL ||
    "postgresql://postgres:kalyani123@localhost:5432/Shopenup_SkinCare";

  const pool = new Pool({ connectionString });
  await pool.connect();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pincode_locations (
      pincode VARCHAR(6) PRIMARY KEY,
      latitude DOUBLE PRECISION NOT NULL,
      longitude DOUBLE PRECISION NOT NULL,
      city TEXT NULL,
      state TEXT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

  for (const seed of DEFAULT_PINCODE_SEEDS) {
    await pool.query(
      `
        INSERT INTO pincode_locations (pincode, latitude, longitude, city, state)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (pincode) DO NOTHING
      `,
      [seed.pincode, seed.latitude, seed.longitude, seed.city, seed.state]
    );
  }

  const count = await pool.query("SELECT COUNT(*)::int AS count FROM pincode_locations");
  console.log(`pincode_locations ready (${count.rows[0].count} rows)`);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
