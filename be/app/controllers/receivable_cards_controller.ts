import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import { DateTime } from 'luxon'
import ReceivableCard from '#models/receivable_card'
import Payment from '#models/payment'

type TransactionStatus = 'unpaid' | 'partial' | 'paid'

function calculateTransactionState(
  transactionAmount: number,
  paidAmount: number
): {
  remainingAmount: number
  status: TransactionStatus
  hasReceivablePlan: boolean
} | null {
  if (paidAmount > transactionAmount) {
    return null
  }

  const remainingAmount = transactionAmount - paidAmount
  const hasReceivablePlan = remainingAmount > 0

  let status: TransactionStatus = 'unpaid'

  if (paidAmount === 0) {
    status = 'unpaid'
  } else if (remainingAmount === 0) {
    status = 'paid'
  } else {
    status = 'partial'
  }

  return {
    remainingAmount,
    status,
    hasReceivablePlan,
  }
}

export default class ReceivableCardsController {
  public async index({ response }: HttpContext) {
    const rows = await db
      .from('receivable_cards as rc')
      .select('rc.id')
      .select(
        db.raw(`
          ROW_NUMBER() OVER (
            PARTITION BY rc.receivable_plan_id
            ORDER BY rc.due_date ASC, rc.period_no ASC
          ) as row_num
        `)
      )

    const nearestCardIds = rows.filter((row) => Number(row.row_num) === 1).map((row) => row.id)

    const receivableCards = await ReceivableCard.query()
      .whereNot('status', 'paid')
      .whereIn('id', nearestCardIds)
      .preload('client', (clientQuery) => {
        clientQuery.select(['id', 'name'])
      })
      .orderBy('due_date', 'asc')
      .orderBy('period_no', 'asc')

    return response.ok({
      message: 'Receivable cards fetched successfully',
      data: receivableCards,
    })
  }

  public async payment({ params, request, response }: HttpContext) {
    const payload = request.only(['paymentDate', 'paymentMethod', 'referenceNumber', 'notes'])

    const receivableCard = await ReceivableCard.query()
      .where('id', params.id)
      .preload('transaction' as any)
      .preload('receivablePlan')
      .first()

    if (!receivableCard) {
      return response.notFound({
        message: 'Receivable card not found',
      })
    }

    if (receivableCard.status === 'paid') {
      return response.badRequest({
        message: 'Receivable card already paid',
      })
    }

    const remainingAmount = Number(receivableCard.remainingAmount)

    if (remainingAmount <= 0) {
      return response.badRequest({
        message: 'Receivable card has no remaining amount',
      })
    }

    const transaction = receivableCard.transaction

    if (!transaction) {
      return response.notFound({
        message: 'Transaction not found',
      })
    }

    const receivablePlan = receivableCard.receivablePlan

    if (!receivablePlan) {
      return response.notFound({
        message: 'Receivable plan not found',
      })
    }

    const trx = await db.transaction()

    try {
      await Payment.create(
        {
          transactionId: receivableCard.transactionId,
          receivableCardId: receivableCard.id,
          clientId: receivableCard.clientId,
          paymentDate: payload.paymentDate ?? DateTime.now().toISODate(),
          amount: remainingAmount.toFixed(2),
          paymentMethod: payload.paymentMethod ?? null,
          referenceNumber: payload.referenceNumber ?? null,
          notes: payload.notes ?? `Payment for receivable card period ${receivableCard.periodNo}`,
        },
        { client: trx }
      )

      receivableCard.useTransaction(trx)
      receivableCard.merge({
        paidAmount: Number(receivableCard.principalAmount).toFixed(2),
        remainingAmount: '0.00',
        status: 'paid',
      })
      await receivableCard.save()

      const totalPaidResult = await Payment.query({ client: trx })
        .where('transaction_id', transaction.id)
        .sum('amount as total')

      const totalPaid = Number(totalPaidResult[0].$extras.total ?? 0)
      const transactionAmount = Number(transaction.transactionAmount)

      const computed = calculateTransactionState(transactionAmount, totalPaid)

      if (!computed) {
        throw new Error('Payment total exceeds transaction amount')
      }

      transaction.useTransaction(trx)
      transaction.merge({
        paidAmount: totalPaid.toFixed(2),
        remainingAmount: computed.remainingAmount.toFixed(2),
        status: computed.status,
        hasReceivablePlan: computed.hasReceivablePlan,
      })
      await transaction.save()

      const unpaidCardsCountResult = await ReceivableCard.query({ client: trx })
        .where('receivable_plan_id', receivablePlan.id)
        .whereNot('status', 'paid')
        .count('* as total')

      const unpaidCardsCount = Number(unpaidCardsCountResult[0].$extras.total ?? 0)

      receivablePlan.useTransaction(trx)
      receivablePlan.merge({
        status: unpaidCardsCount === 0 ? 'completed' : 'active',
      })
      await receivablePlan.save()

      await trx.commit()

      await receivableCard.load('client', (query) => {
        query.select(['id', 'name'])
      })

      return response.ok({
        message: 'Receivable card paid successfully',
        data: receivableCard,
      })
    } catch (error: any) {
      await trx.rollback()

      return response.internalServerError({
        message: 'Failed to pay receivable card',
        error: error.message,
      })
    }
  }
}
