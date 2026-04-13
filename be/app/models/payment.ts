import { DateTime } from 'luxon'
import { column, belongsTo } from '@adonisjs/lucid/orm'
import type { BelongsTo } from '@adonisjs/lucid/types/relations'
import AppBaseModel from './base_model.js'
import Transaction from './transaction.js'
import ReceivableCard from './receivable_card.js'
import Client from './client.js'

export default class Payment extends AppBaseModel {
  public static table = 'payments'

  @column({ isPrimary: true })
  declare id: string

  @column({ columnName: 'transaction_id' })
  declare transactionId: string

  @column({ columnName: 'receivable_card_id' })
  declare receivableCardId: string | null

  @column({ columnName: 'client_id' })
  declare clientId: string

  @column.date({ columnName: 'payment_date' })
  declare paymentDate: DateTime

  @column()
  declare amount: string

  @column({ columnName: 'payment_method' })
  declare paymentMethod: string | null

  @column({ columnName: 'reference_number' })
  declare referenceNumber: string | null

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

  @belongsTo(() => ReceivableCard, {
    foreignKey: 'receivableCardId',
  })
  declare receivableCard: BelongsTo<typeof ReceivableCard>

  @belongsTo(() => Client, {
    foreignKey: 'clientId',
  })
  declare client: BelongsTo<typeof Client>
}
