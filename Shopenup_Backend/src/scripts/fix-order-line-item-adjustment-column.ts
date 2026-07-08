import pg from "pg"
import { ExecArgs } from "@shopenup/framework/types"

export default async function fixOrderLineItemAdjustmentColumn({
  container,
}: ExecArgs) {
  const logger = container.resolve("logger")
  const connectionString = process.env.DATABASE_URL

  if (!connectionString) {
    throw new Error("DATABASE_URL is not set")
  }

  const client = new pg.Client({ connectionString })

  try {
    await client.connect()

    const columnCheck = await client.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'order_line_item_adjustment'
        AND column_name = 'is_tax_inclusive'
    `)

    if (columnCheck.rows.length > 0) {
      logger.info(
        "order_line_item_adjustment.is_tax_inclusive already exists — nothing to do."
      )
      return
    }

    await client.query(`
      ALTER TABLE IF EXISTS "order_line_item_adjustment"
      ADD COLUMN IF NOT EXISTS "is_tax_inclusive" boolean NOT NULL DEFAULT false;
    `)

    logger.info(
      "Added order_line_item_adjustment.is_tax_inclusive column successfully."
    )
  } finally {
    await client.end()
  }
}
