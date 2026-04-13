import type { HttpContext } from '@adonisjs/core/http'
import db from '@adonisjs/lucid/services/db'
import Transaction from '#models/transaction'
import Client from '#models/client'
import Payment from '#models/payment'
import ReceivablePlan from '#models/receivable_plan'

type TransactionStatus = 'unpaid' | 'partial' | 'paid'
type PlanType = 'daily' | 'weekly' | 'monthly'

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

function validatePlanInput(plan: any): string | null {
  if (!plan) {
    return 'receivablePlan wajib diisi jika transaksi belum lunas'
  }

  if (!plan.planType) {
    return 'receivablePlan.planType wajib diisi'
  }

  if (!['daily', 'weekly', 'monthly'].includes(plan.planType)) {
    return 'receivablePlan.planType harus daily, weekly, atau monthly'
  }

  if (plan.tenorCount === undefined || plan.tenorCount === null) {
    return 'receivablePlan.tenorCount wajib diisi'
  }

  const tenorCount = Number(plan.tenorCount)
  if (Number.isNaN(tenorCount) || tenorCount <= 0) {
    return 'receivablePlan.tenorCount harus angka lebih dari 0'
  }

  if (!plan.startDate) {
    return 'receivablePlan.startDate wajib diisi'
  }

  if (!plan.firstDueDate) {
    return 'receivablePlan.firstDueDate wajib diisi'
  }

  if (plan.planType === 'weekly') {
    if (plan.dayOfWeek === undefined || plan.dayOfWeek === null) {
      return 'receivablePlan.dayOfWeek wajib diisi untuk planType weekly'
    }

    const dayOfWeek = Number(plan.dayOfWeek)
    if (Number.isNaN(dayOfWeek) || dayOfWeek < 1 || dayOfWeek > 7) {
      return 'receivablePlan.dayOfWeek harus angka 1 sampai 7'
    }
  }

  if (plan.planType === 'monthly') {
    if (plan.dayOfMonth === undefined || plan.dayOfMonth === null) {
      return 'receivablePlan.dayOfMonth wajib diisi untuk planType monthly'
    }

    const dayOfMonth = Number(plan.dayOfMonth)
    if (Number.isNaN(dayOfMonth) || dayOfMonth < 1 || dayOfMonth > 31) {
      return 'receivablePlan.dayOfMonth harus angka 1 sampai 31'
    }
  }

  return null
}

export default class TransactionsController {
  public async index({ response }: HttpContext) {
    const transactions = await Transaction.query()
      .preload('client')
      .preload('payments')
      .preload('receivablePlan')
      .orderBy('created_at', 'desc')

    return response.ok({
      message: 'Transactions fetched successfully',
      data: transactions,
    })
  }

  public async show({ params, response }: HttpContext) {
    const transaction = await Transaction.query()
      .where('id', params.id)
      .preload('client')
      .preload('payments')
      .preload('receivablePlan')
      .first()

    if (!transaction) {
      return response.notFound({
        message: 'Transaction not found',
      })
    }

    return response.ok({
      message: 'Transaction fetched successfully',
      data: transaction,
    })
  }

  public async store({ request, response }: HttpContext) {
    const payload = request.only([
      'clientId',
      'invoiceNumber',
      'transactionDate',
      'transactionAmount',
      'paidAmount',
      'notes',
      'paymentDate',
      'paymentMethod',
      'referenceNumber',
      'paymentNotes',
      'receivablePlan',
    ])

    if (!payload.clientId) {
      return response.badRequest({ message: 'clientId is required' })
    }

    if (!payload.invoiceNumber) {
      return response.badRequest({ message: 'invoiceNumber is required' })
    }

    if (!payload.transactionDate) {
      return response.badRequest({ message: 'transactionDate is required' })
    }

    if (payload.transactionAmount === undefined || payload.transactionAmount === null) {
      return response.badRequest({ message: 'transactionAmount is required' })
    }

    const client = await Client.find(payload.clientId)

    if (!client) {
      return response.notFound({ message: 'Client not found' })
    }

    const transactionAmount = Number(payload.transactionAmount)
    const paidAmount = Number(payload.paidAmount ?? 0)

    if (Number.isNaN(transactionAmount) || transactionAmount <= 0) {
      return response.badRequest({
        message: 'transactionAmount must be a valid number greater than 0',
      })
    }

    if (Number.isNaN(paidAmount) || paidAmount < 0) {
      return response.badRequest({
        message: 'paidAmount must be a valid number',
      })
    }

    const computed = calculateTransactionState(transactionAmount, paidAmount)

    if (!computed) {
      return response.badRequest({
        message: 'paidAmount cannot be greater than transactionAmount',
      })
    }

    if (computed.hasReceivablePlan) {
      const planError = validatePlanInput(payload.receivablePlan)
      if (planError) {
        return response.badRequest({ message: planError })
      }
    }

    const trx = await db.transaction()

    try {
      const transaction = await Transaction.create(
        {
          clientId: payload.clientId,
          invoiceNumber: payload.invoiceNumber,
          transactionDate: payload.transactionDate,
          transactionAmount: transactionAmount.toFixed(2),
          paidAmount: paidAmount.toFixed(2),
          remainingAmount: computed.remainingAmount.toFixed(2),
          status: computed.status,
          hasReceivablePlan: computed.hasReceivablePlan,
          notes: payload.notes ?? null,
        },
        { client: trx }
      )

      if (paidAmount > 0) {
        await Payment.create(
          {
            transactionId: transaction.id,
            receivableCardId: null,
            clientId: payload.clientId,
            paymentDate: payload.paymentDate ?? payload.transactionDate,
            amount: paidAmount.toFixed(2),
            paymentMethod: payload.paymentMethod ?? null,
            referenceNumber: payload.referenceNumber ?? null,
            notes: payload.paymentNotes ?? 'Initial payment',
          },
          { client: trx }
        )
      }

      if (computed.hasReceivablePlan) {
        const plan = payload.receivablePlan
        const tenorCount = Number(plan.tenorCount)
        const installmentAmount = computed.remainingAmount / tenorCount

        await ReceivablePlan.create(
          {
            transactionId: transaction.id,
            planType: plan.planType as PlanType,
            tenorCount,
            intervalValue: 1,
            installmentAmount: installmentAmount.toFixed(2),
            startDate: plan.startDate,
            firstDueDate: plan.firstDueDate,
            dayOfWeek: plan.planType === 'weekly' ? Number(plan.dayOfWeek) : null,
            dayOfMonth: plan.planType === 'monthly' ? Number(plan.dayOfMonth) : null,
            generatedUntilDate: null,
            status: 'active',
            notes: plan.notes ?? null,
          },
          { client: trx }
        )
      }

      await trx.commit()

      await transaction.load('client')
      await transaction.load('payments')
      await transaction.load('receivablePlan')

      return response.created({
        message: 'Transaction created successfully',
        data: transaction,
      })
    } catch (error: any) {
      await trx.rollback()

      return response.internalServerError({
        message: 'Failed to create transaction',
        error: error.message,
      })
    }
  }

  public async update({ params, request, response }: HttpContext) {
    const transaction = await Transaction.find(params.id)

    if (!transaction) {
      return response.notFound({
        message: 'Transaction not found',
      })
    }

    const payload = request.only([
      'clientId',
      'invoiceNumber',
      'transactionDate',
      'transactionAmount',
      'notes',
      'receivablePlan',
    ])

    if (!payload.clientId) {
      return response.badRequest({ message: 'clientId is required' })
    }

    if (!payload.invoiceNumber) {
      return response.badRequest({ message: 'invoiceNumber is required' })
    }

    if (!payload.transactionDate) {
      return response.badRequest({ message: 'transactionDate is required' })
    }

    if (payload.transactionAmount === undefined || payload.transactionAmount === null) {
      return response.badRequest({ message: 'transactionAmount is required' })
    }

    const client = await Client.find(payload.clientId)

    if (!client) {
      return response.notFound({ message: 'Client not found' })
    }

    const transactionAmount = Number(payload.transactionAmount)

    if (Number.isNaN(transactionAmount) || transactionAmount <= 0) {
      return response.badRequest({
        message: 'transactionAmount must be a valid number greater than 0',
      })
    }

    const totalPaidResult = await Payment.query()
      .where('transaction_id', transaction.id)
      .sum('amount as total')

    const totalPaid = Number(totalPaidResult[0].$extras.total ?? 0)

    const computed = calculateTransactionState(transactionAmount, totalPaid)

    if (!computed) {
      return response.badRequest({
        message: 'Existing payment total is greater than transactionAmount',
      })
    }

    if (computed.hasReceivablePlan) {
      const planError = validatePlanInput(payload.receivablePlan)
      if (planError) {
        return response.badRequest({ message: planError })
      }
    }

    const trx = await db.transaction()

    try {
      transaction.useTransaction(trx)
      transaction.merge({
        clientId: payload.clientId,
        invoiceNumber: payload.invoiceNumber,
        transactionDate: payload.transactionDate,
        transactionAmount: transactionAmount.toFixed(2),
        paidAmount: totalPaid.toFixed(2),
        remainingAmount: computed.remainingAmount.toFixed(2),
        status: computed.status,
        hasReceivablePlan: computed.hasReceivablePlan,
        notes: payload.notes ?? null,
      })
      await transaction.save()

      const existingPlan = await ReceivablePlan.query({ client: trx })
        .where('transaction_id', transaction.id)
        .first()

      if (computed.hasReceivablePlan) {
        const plan = payload.receivablePlan
        const tenorCount = Number(plan.tenorCount)
        const installmentAmount = computed.remainingAmount / tenorCount

        if (existingPlan) {
          existingPlan.useTransaction(trx)
          existingPlan.merge({
            planType: plan.planType as PlanType,
            tenorCount,
            intervalValue: 1,
            installmentAmount: installmentAmount.toFixed(2),
            startDate: plan.startDate,
            firstDueDate: plan.firstDueDate,
            dayOfWeek: plan.planType === 'weekly' ? Number(plan.dayOfWeek) : null,
            dayOfMonth: plan.planType === 'monthly' ? Number(plan.dayOfMonth) : null,
            notes: plan.notes ?? null,
          })
          await existingPlan.save()
        } else {
          await ReceivablePlan.create(
            {
              transactionId: transaction.id,
              planType: plan.planType as PlanType,
              tenorCount,
              intervalValue: 1,
              installmentAmount: installmentAmount.toFixed(2),
              startDate: plan.startDate,
              firstDueDate: plan.firstDueDate,
              dayOfWeek: plan.planType === 'weekly' ? Number(plan.dayOfWeek) : null,
              dayOfMonth: plan.planType === 'monthly' ? Number(plan.dayOfMonth) : null,
              generatedUntilDate: null,
              status: 'active',
              notes: plan.notes ?? null,
            },
            { client: trx }
          )
        }
      } else if (existingPlan) {
        existingPlan.useTransaction(trx)
        await existingPlan.delete()
      }

      await trx.commit()

      await transaction.load('client')
      await transaction.load('payments')
      await transaction.load('receivablePlan')

      return response.ok({
        message: 'Transaction updated successfully',
        data: transaction,
      })
    } catch (error: any) {
      await trx.rollback()

      return response.internalServerError({
        message: 'Failed to update transaction',
        error: error.message,
      })
    }
  }

  public async destroy({ params, response }: HttpContext) {
    const transaction = await Transaction.find(params.id)

    if (!transaction) {
      return response.notFound({
        message: 'Transaction not found',
      })
    }

    await transaction.delete()

    return response.ok({
      message: 'Transaction deleted successfully',
    })
  }
}
