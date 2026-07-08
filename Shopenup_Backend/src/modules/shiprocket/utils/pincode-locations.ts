import type { Pool } from "pg";

type PincodeSeed = {
  pincode: string;
  latitude: number;
  longitude: number;
  city?: string;
  state?: string;
};

const DEFAULT_PINCODE_SEEDS: PincodeSeed[] = [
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
  { pincode: "302001", latitude: 26.9124, longitude: 75.7873, city: "Jaipur", state: "Rajasthan" },
  { pincode: "226001", latitude: 26.8467, longitude: 80.9462, city: "Lucknow", state: "Uttar Pradesh" },
  { pincode: "395001", latitude: 21.1702, longitude: 72.8311, city: "Surat", state: "Gujarat" },
  { pincode: "122001", latitude: 28.4595, longitude: 77.0266, city: "Gurugram", state: "Haryana" },
  { pincode: "201301", latitude: 28.5355, longitude: 77.391, city: "Noida", state: "Uttar Pradesh" },
];

let ensurePromise: Promise<void> | null = null;

async function upsertPincode(pool: Pool, seed: PincodeSeed) {
  await pool.query(
    `
      INSERT INTO pincode_locations (pincode, latitude, longitude, city, state)
      VALUES ($1, $2, $3, $4, $5)
      ON CONFLICT (pincode) DO NOTHING
    `,
    [seed.pincode, seed.latitude, seed.longitude, seed.city ?? null, seed.state ?? null]
  );
}

async function seedDefaultPincodes(pool: Pool) {
  for (const seed of DEFAULT_PINCODE_SEEDS) {
    await upsertPincode(pool, seed);
  }
}

async function seedStockLocationPincodes(pool: Pool) {
  const fallbackPin = process.env.DEFAULT_PICKUP_PIN || "400001";
  const fallback = DEFAULT_PINCODE_SEEDS.find((seed) => seed.pincode === fallbackPin) ||
    DEFAULT_PINCODE_SEEDS[0];

  const stockPins = await pool.query(`
    SELECT DISTINCT trim(sla.postal_code) AS pincode
    FROM stock_location sl
    JOIN stock_location_address sla ON sla.id = sl.address_id
    WHERE sl.deleted_at IS NULL
      AND sla.deleted_at IS NULL
      AND sla.postal_code IS NOT NULL
      AND trim(sla.postal_code) <> ''
  `);

  for (const row of stockPins.rows) {
    const pincode = String(row.pincode || "").trim();
    if (!/^\d{6}$/.test(pincode)) {
      continue;
    }

    await upsertPincode(pool, {
      pincode,
      latitude: fallback.latitude,
      longitude: fallback.longitude,
      city: fallback.city,
      state: fallback.state,
    });
  }
}

export async function ensurePincodeLocationsTable(pool: Pool) {
  if (!ensurePromise) {
    ensurePromise = (async () => {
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

      await pool.query(`
        CREATE INDEX IF NOT EXISTS idx_pincode_locations_pincode
        ON pincode_locations (pincode)
      `);

      await seedDefaultPincodes(pool);
      await seedStockLocationPincodes(pool);
    })().catch((error) => {
      ensurePromise = null;
      throw error;
    });
  }

  await ensurePromise;
}
