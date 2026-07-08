const { Client } = require("pg");

async function main() {
  const client = new Client({
    connectionString:
      process.env.DATABASE_URL ||
      "postgresql://postgres:kalyani123@localhost:5432/Shopenup-Stage-New-Shiprocket",
  });
  await client.connect();

  const email = "kalyani@codecolonies.com";

  const res = await client.query(
    `SELECT ai.id, ai.app_metadata, pi.entity_id, pi.provider_metadata
     FROM auth_identity ai
     JOIN provider_identity pi ON pi.auth_identity_id = ai.id
     WHERE pi.entity_id = $1`,
    [email]
  );

  console.log(JSON.stringify(res.rows, null, 2));

  const link = await client.query(
    `SELECT * FROM auth_identity_user WHERE user_id = (
       SELECT id FROM "user" WHERE email = $1
     )`,
    [email]
  );
  console.log("\nauth_identity_user links:", link.rows);

  await client.end();
}

main().catch(console.error);
