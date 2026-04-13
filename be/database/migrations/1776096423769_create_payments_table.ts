import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'payments'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()

      table.uuid('transaction_id').references('id').inTable('transactions').onDelete('CASCADE')
      table.uuid('receivable_card_id').nullable().references('id').inTable('receivable_cards')
      table.uuid('client_id').references('id').inTable('clients')

      table.date('payment_date').notNullable()
      table.decimal('amount', 15, 2).notNullable()

      table.string('payment_method').nullable()
      table.string('reference_number').nullable()
      table.text('notes').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
