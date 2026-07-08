import { Migration } from "@mikro-orm/migrations"

export class Migration20260706120000 extends Migration {
  async up(): Promise<void> {
    this.addSql(
      `alter table if exists "order_line_item_adjustment" add column if not exists "is_tax_inclusive" boolean not null default false;`
    )
  }

  async down(): Promise<void> {
    this.addSql(
      `alter table if exists "order_line_item_adjustment" drop column if exists "is_tax_inclusive";`
    )
  }
}
