import { DateTime } from 'luxon'
import { column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import AppBaseModel from './base_model.js'
import Transaction from './transaction.js'
import ReceivablePlan from './receivable_plan.js'
import Client from './client.js'
import Payment from './payment.js'

export type ReceivableCardStatus = 'open' | 'partial' | 'paid' | 'overdue' | 'cancelled'

export default class ReceivableCard extends AppBaseModel {
  public static table = 'receivable_cards'

  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'transaction_id' })
  declare transactionId: string

  @column({ columnName: 'receivable_plan_id' })
  declare receivablePlanId: string

  @column({ columnName: 'client_id' })
  declare clientId: string

  @column({ columnName: 'period_no' })
  declare periodNo: number

  @column.date({ columnName: 'billing_date' })
  declare billingDate: DateTime

  @column.date({ columnName: 'due_date' })
  declare dueDate: DateTime

  @column({ columnName: 'principal_amount' })
  declare principalAmount: string

  @column({ columnName: 'paid_amount' })
  declare paidAmount: string

  @column({ columnName: 'remaining_amount' })
  declare remainingAmount: string

  @column()
  declare status: ReceivableCardStatus

  @column.dateTime({ columnName: 'generated_at' })
  declare generatedAt: DateTime

  @column()
  declare notes: string | null

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @belongsTo(() => Transaction, {
    foreignKey: 'transactionId',
  })
  declare transaction: BelongsTo<typeof Transaction>

  @belongsTo(() => ReceivablePlan, {
    foreignKey: 'receivablePlanId',
  })
  declare receivablePlan: BelongsTo<typeof ReceivablePlan>

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  declare client: BelongsTo<typeof Client>

  @hasMany(() => Payment, {
    foreignKey: 'receivableCardId',
  })
  declare payments: HasMany<typeof Payment>
}
