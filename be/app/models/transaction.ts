import { DateTime } from 'luxon'
import { column, belongsTo, hasOne, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasOne, HasMany } from '@adonisjs/lucid/types/relations'
import AppBaseModel from './base_model.js'
import Client from './client.js'
import ReceivablePlan from './receivable_plan.js'
import ReceivableCard from './receivable_card.js'
import Payment from './payment.js'

export type TransactionStatus = 'unpaid' | 'partial' | 'paid'

export default class Transaction extends AppBaseModel {
  public static table = 'transactions'

  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'client_id' })
  declare clientId: string

  @column({ columnName: 'invoice_number' })
  declare invoiceNumber: string

  @column.date({ columnName: 'transaction_date' })
  declare transactionDate: DateTime

  @column({ columnName: 'transaction_amount' })
  declare transactionAmount: string

  @column({ columnName: 'down_payment' })
  declare downPayment: string

  @column({ columnName: 'paid_amount' })
  declare paidAmount: string

  @column({ columnName: 'remaining_amount' })
  declare remainingAmount: string

  @column()
  declare status: TransactionStatus

  @column({ columnName: 'has_receivable_plan' })
  declare hasReceivablePlan: boolean

  @column()
  declare notes: string | null

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  declare client: BelongsTo<typeof Client>

  @hasOne(() => ReceivablePlan, {
    foreignKey: 'transactionId',
  })
  declare receivablePlan: HasOne<typeof ReceivablePlan>

  @hasMany(() => ReceivableCard, {
    foreignKey: 'transactionId',
  })
  declare receivableCards: HasMany<typeof ReceivableCard>

  @hasMany(() => Payment, {
    foreignKey: 'transactionId',
  })
  declare payments: HasMany<typeof Payment>
}
