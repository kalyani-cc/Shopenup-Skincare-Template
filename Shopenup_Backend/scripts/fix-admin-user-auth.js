/**
 * Links an existing admin user to an auth identity that only has customer_id.
 * Run: node scripts/fix-admin-user-auth.js [email]
 */
const { Client } = require("pg");

async function main() {
  const email = process.argv[2] || "kalyani@codecolonies.com";

  const client = new Client({
    connectionString:
      process.env.DATABASE_URL ||
      "postgresql://postgres:kalyani123@localhost:5432/Shopenup-Stage-New-Shiprocket",
  });
  await client.connect();

  const userRes = await client.query(
    `SELECT id, email FROM "user" WHERE email = $1 LIMIT 1`,
    [email]
  );
  if (!userRes.rows.length) {
    throw new Error(`No admin user found for ${email}`);
  }
  const user = userRes.rows[0];

  const authRes = await client.query(
    `SELECT ai.id, ai.app_metadata
     FROM auth_identity ai
     JOIN provider_identity pi ON pi.auth_identity_id = ai.id
     WHERE pi.entity_id = $1 AND pi.provider = 'emailpass'
     LIMIT 1`,
    [email]
  );
  if (!authRes.rows.length) {
    throw new Error(`No emailpass auth identity for ${email}`);
  }

  const authIdentity = authRes.rows[0];
  const appMetadata = authIdentity.app_metadata || {};

  if (appMetadata.user_id === user.id) {
    console.log(`Already linked: user_id=${user.id}`);
    await client.end();
    return;
  }

  if (appMetadata.user_id && appMetadata.user_id !== user.id) {
    throw new Error(
      `Auth identity already linked to different user_id=${appMetadata.user_id}`
    );
  }

  appMetadata.user_id = user.id;

  await client.query(
    `UPDATE auth_identity SET app_metadata = $1::jsonb, updated_at = now() WHERE id = $2`,
    [JSON.stringify(appMetadata), authIdentity.id]
  );

  console.log(`Linked admin user ${user.id} to auth identity ${authIdentity.id}`);
  console.log("app_metadata:", appMetadata);

  await client.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
