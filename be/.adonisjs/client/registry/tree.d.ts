/* eslint-disable prettier/prettier */
import type { routes } from './index.ts'

export interface ApiDefinition {
  clients: {
    index: typeof routes['clients.index']
    store: typeof routes['clients.store']
    update: typeof routes['clients.update']
    destroy: typeof routes['clients.destroy']
  }
  transactions: {
    index: typeof routes['transactions.index']
    show: typeof routes['transactions.show']
    store: typeof routes['transactions.store']
    update: typeof routes['transactions.update']
    destroy: typeof routes['transactions.destroy']
  }
  receivables: {
    index: typeof routes['receivables.index']
    generate: typeof routes['receivables.generate']
  }
  receivableCards: {
    index: typeof routes['receivable_cards.index']
    payment: typeof routes['receivable_cards.payment']
  }
}
