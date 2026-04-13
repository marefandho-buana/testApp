import { DateTime } from 'luxon'
import { column, hasMany } from '@adonisjs/lucid/orm'
import type { HasMany } from '@adonisjs/lucid/types/relations'
import AppBaseModel from './base_model.js'
import Transaction from './transaction.js'
import ReceivableCard from './receivable_card.js'
import Payment from './payment.js'

export default class Client extends AppBaseModel {
  public static table = 'clients'

  @column({ isPrimary: true })
  declare id: string

  @column()
  declare name: string

  @column.dateTime({ autoCreate: true, columnName: 'created_at' })
  declare createdAt: DateTime

  @column.dateTime({ autoCreate: true, autoUpdate: true, columnName: 'updated_at' })
  declare updatedAt: DateTime

  @hasMany(() => Transaction, {
    foreignKey: 'clientId',
  })
  declare transactions: HasMany<typeof Transaction>

  @hasMany(() => ReceivableCard, {
    foreignKey: 'clientId',
  })
  declare receivableCards: HasMany<typeof ReceivableCard>

  @hasMany(() => Payment, {
    foreignKey: 'clientId',
  })
  declare payments: HasMany<typeof Payment>
}
