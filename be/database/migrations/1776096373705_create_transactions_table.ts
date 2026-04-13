import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'transactions'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()

      table.uuid('client_id').notNullable().references('id').inTable('clients').onDelete('CASCADE')

      table.string('invoice_number').notNullable().unique()
      table.date('transaction_date').notNullable()

      table.decimal('transaction_amount', 15, 2).defaultTo(0)
      table.decimal('paid_amount', 15, 2).defaultTo(0)
      table.decimal('remaining_amount', 15, 2).defaultTo(0)

      table.enu('status', ['unpaid', 'partial', 'paid']).defaultTo('unpaid')

      table.boolean('has_receivable_plan').defaultTo(false)
      table.text('notes').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')

      table.index(['client_id'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
