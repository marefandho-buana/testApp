import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'receivable_plans'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()

      table
        .uuid('transaction_id')
        .notNullable()
        .unique()
        .references('id')
        .inTable('transactions')
        .onDelete('CASCADE')

      table.enu('plan_type', ['installment', 'daily', 'weekly', 'monthly']).notNullable()

      table.integer('tenor_count').notNullable()
      table.integer('interval_value').defaultTo(1)
      table.decimal('installment_amount', 15, 2).notNullable()

      table.date('start_date').notNullable()
      table.date('first_due_date').notNullable()

      table.integer('day_of_week').nullable()
      table.integer('day_of_month').nullable()

      table.date('generated_until_date').nullable()

      table.enu('status', ['active', 'completed', 'cancelled']).defaultTo('active')

      table.text('notes').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
