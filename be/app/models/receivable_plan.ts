import { DateTime } from 'luxon'
import { column, belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'
import AppBaseModel from './base_model.js'
import Transaction from './transaction.js'
import ReceivableCard from './receivable_card.js'

export type ReceivablePlanType = 'installment_count' | 'daily' | 'weekly' | 'monthly'
export type ReceivablePlanStatus = 'active' | 'completed' | 'cancelled'

export default class ReceivablePlan extends AppBaseModel {
  public static table = 'receivable_plans'

  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'transaction_id' })
  declare transactionId: string

  @column({ columnName: 'plan_type' })
  declare planType: ReceivablePlanType

  @column({ columnName: 'tenor_count' })
  declare tenorCount: number

  @column({ columnName: 'interval_value' })
  declare intervalValue: number

  @column({ columnName: 'installment_amount' })
  declare installmentAmount: string

  @column.date({ columnName: 'start_date' })
  declare startDate: DateTime

  @column.date({ columnName: 'first_due_date' })
  declare firstDueDate: DateTime

  @column({ columnName: 'day_of_week' })
  declare dayOfWeek: number | null

  @column({ columnName: 'day_of_month' })
  declare dayOfMonth: number | null

  @column.date({ columnName: 'generated_until_date' })
  declare generatedUntilDate: DateTime | null

  @column()
  declare status: ReceivablePlanStatus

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

  @hasMany(() => ReceivableCard, {
    foreignKey: 'receivablePlanId',
  })
  declare receivableCards: HasMany<typeof ReceivableCard>
}
