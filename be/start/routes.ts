/*
|--------------------------------------------------------------------------
| Routes file
|--------------------------------------------------------------------------
|
| The routes file is used for defining the HTTP routes.
|
*/

import router from '@adonisjs/core/services/router'

const ClientsController = () => import('#controllers/clients_controller')
const TransactionsController = () => import('#controllers/transactions_controller')
const ReceivablesController = () => import('#controllers/receivables_controller')
const ReceivableCardsController = () => import('#controllers/receivable_cards_controller')

router.get('/', () => {
  return { hello: 'world' }
})

router
  .group(() => {
    router.get('/', [ClientsController, 'index'])
    router.post('/', [ClientsController, 'store'])
    router.put('/:id', [ClientsController, 'update'])
    router.delete('/:id', [ClientsController, 'destroy'])
  })
  .prefix('clients')

router
  .group(() => {
    router.get('/', [TransactionsController, 'index'])
    router.get('/:id', [TransactionsController, 'show'])
    router.post('/', [TransactionsController, 'store'])
    router.put('/:id', [TransactionsController, 'update'])
    router.delete('/:id', [TransactionsController, 'destroy'])
  })
  .prefix('transactions')

router
  .group(() => {
    router.get('/', [ReceivablesController, 'index'])
    router.post('/:id', [ReceivablesController, 'generate'])
  })
  .prefix('/receivables')

router
  .group(() => {
    router.get('/', [ReceivableCardsController, 'index'])
    router.post('/:id/payment', [ReceivableCardsController, 'payment'])
  })
  .prefix('/receivable_card')
