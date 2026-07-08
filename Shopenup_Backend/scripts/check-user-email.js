const { Client } = require("pg");

async function main() {
  const client = new Client({
    connectionString:
      "postgresql://postgres:kalyani123@localhost:5432/Shopenup-Stage-New-Shiprocket",
  });
  await client.connect();

  const email = "kalyani@codecolonies.com";

  const queries = [
    `SELECT id, entity_id, provider FROM provider_identity WHERE entity_id = $1`,
    `SELECT pi.entity_id, pi.provider, ai.id as auth_id FROM provider_identity pi JOIN auth_identity ai ON ai.id = pi.auth_identity_id WHERE pi.entity_id = $1`,
    `SELECT id, email FROM "user" WHERE email = $1 OR id = $1`,
  ];

  for (const q of queries) {
    console.log("\n---", q, "---");
    const res = await client.query(q, [email]);
    console.log(res.rows);
  }

  await client.end();
}

main().catch(console.error);
