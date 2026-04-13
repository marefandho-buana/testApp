import { BaseSchema } from '@adonisjs/lucid/schema'

export default class extends BaseSchema {
  protected tableName = 'receivable_cards'

  async up() {
    this.schema.createTable(this.tableName, (table) => {
      table.uuid('id').primary()

      table.uuid('transaction_id').references('id').inTable('transactions').onDelete('CASCADE')
      table
        .uuid('receivable_plan_id')
        .references('id')
        .inTable('receivable_plans')
        .onDelete('CASCADE')
      table.uuid('client_id').references('id').inTable('clients').onDelete('CASCADE')

      table.integer('period_no').notNullable()
      table.date('billing_date').notNullable()
      table.date('due_date').notNullable()

      table.decimal('principal_amount', 15, 2).notNullable()
      table.decimal('paid_amount', 15, 2).defaultTo(0)
      table.decimal('remaining_amount', 15, 2).notNullable()

      table.enu('status', ['open', 'partial', 'paid', 'overdue', 'cancelled']).defaultTo('open')

      table.timestamp('generated_at')
      table.text('notes').nullable()

      table.timestamp('created_at')
      table.timestamp('updated_at')

      table.unique(['receivable_plan_id', 'period_no'])
    })
  }

  async down() {
    this.schema.dropTable(this.tableName)
  }
}
