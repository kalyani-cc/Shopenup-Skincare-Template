const { Client } = require("pg");

async function main() {
  const url =
    process.argv[2] ||
    "postgresql://postgres:kalyani123@localhost:5432/Shopenup_SkinCare";
  const client = new Client({ connectionString: url });
  await client.connect();
  const res = await client.query(
    `SELECT tablename FROM pg_tables WHERE schemaname='public' ORDER BY tablename`
  );
  console.log(`Database: ${url.split("/").pop()}`);
  console.log(`Table count: ${res.rows.length}`);
  console.log(res.rows.slice(0, 15).map((r) => r.tablename).join(", "));
  await client.end();
}

main().catch(console.error);
