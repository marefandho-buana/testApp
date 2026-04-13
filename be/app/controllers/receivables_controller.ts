import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import ReceivablePlan from '#models/receivable_plan'
import ReceivableCard from '#models/receivable_card'
import { DateTime } from 'luxon'

export default class ReceivablesController {
  public async index({ response }: HttpContext) {
    const receivables = await ReceivablePlan.query()
      .where('status', 'active')
      .preload('transaction' as any, (transactionQuery) => {
        transactionQuery.preload('client')
      })
      .orderBy('created_at', 'desc')

    return response.ok({
      message: 'Receivables fetched successfully',
      data: receivables,
    })
  }

  public async generate({ params, response }: HttpContext) {
    const receivablePlan = await ReceivablePlan.query()
      .where('id', params.id)
      .where('status', 'active')
      .preload('transaction' as any, (transactionQuery) => {
        transactionQuery.preload('client')
      })
      .first()

    if (!receivablePlan) {
      return response.notFound({
        message: 'Active receivable plan not found',
      })
    }

    const existingCards = await ReceivableCard.query()
      .where('receivable_plan_id', receivablePlan.id)
      .count('* as total')

    const totalExistingCards = Number(existingCards[0].$extras.total ?? 0)

    if (totalExistingCards > 0) {
      return response.badRequest({
        message: 'Receivable cards already generated',
      })
    }

    const transaction = receivablePlan.transaction

    if (!transaction) {
      return response.notFound({
        message: 'Transaction not found',
      })
    }

    const tenorCount = Number(receivablePlan.tenorCount)
    const totalRemainingAmount = Number(transaction.remainingAmount)

    if (tenorCount <= 0) {
      return response.badRequest({
        message: 'Invalid tenor count',
      })
    }

    if (totalRemainingAmount <= 0) {
      return response.badRequest({
        message: 'Transaction has no remaining amount',
      })
    }

    const trx = await db.transaction()

    try {
      const baseAmount = Number((totalRemainingAmount / tenorCount).toFixed(2))
      let allocatedAmount = 0

      const payloads: Array<Record<string, any>> = []

      for (let periodNo = 1; periodNo <= tenorCount; periodNo++) {
        const principalAmount =
          periodNo === tenorCount
            ? Number((totalRemainingAmount - allocatedAmount).toFixed(2))
            : baseAmount

        allocatedAmount = Number((allocatedAmount + principalAmount).toFixed(2))

        payloads.push({
          transactionId: transaction.id,
          receivablePlanId: receivablePlan.id,
          clientId: transaction.clientId,
          periodNo,
          billingDate: receivablePlan.startDate,
          dueDate: receivablePlan.firstDueDate,
          principalAmount: principalAmount.toFixed(2),
          paidAmount: '0.00',
          remainingAmount: principalAmount.toFixed(2),
          status: 'open',
          generatedAt: DateTime.now(),
          notes: null,
        })
      }

      await ReceivableCard.createMany(payloads, { client: trx })

      receivablePlan.useTransaction(trx)
      receivablePlan.generatedUntilDate = receivablePlan.firstDueDate
      await receivablePlan.save()

      await trx.commit()

      const receivableCards = await ReceivableCard.query()
        .where('receivable_plan_id', receivablePlan.id)
        .orderBy('period_no', 'asc')

      return response.ok({
        message: 'Receivable cards generated successfully',
        data: receivableCards,
      })
    } catch (error: any) {
      await trx.rollback()

      return response.internalServerError({
        message: 'Failed to generate receivable cards',
        error: error.message,
      })
    }
  }
}
