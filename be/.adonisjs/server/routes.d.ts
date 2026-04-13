import '@adonisjs/core/types/http'

type ParamValue = string | number | bigint | boolean

export type ScannedRoutes = {
  ALL: {
    'clients.index': { paramsTuple?: []; params?: {} }
    'clients.store': { paramsTuple?: []; params?: {} }
    'clients.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'clients.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'transactions.index': { paramsTuple?: []; params?: {} }
    'transactions.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'transactions.store': { paramsTuple?: []; params?: {} }
    'transactions.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'transactions.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'receivables.index': { paramsTuple?: []; params?: {} }
    'receivables.generate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'receivable_cards.index': { paramsTuple?: []; params?: {} }
    'receivable_cards.payment': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  GET: {
    'clients.index': { paramsTuple?: []; params?: {} }
    'transactions.index': { paramsTuple?: []; params?: {} }
    'transactions.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'receivables.index': { paramsTuple?: []; params?: {} }
    'receivable_cards.index': { paramsTuple?: []; params?: {} }
  }
  HEAD: {
    'clients.index': { paramsTuple?: []; params?: {} }
    'transactions.index': { paramsTuple?: []; params?: {} }
    'transactions.show': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'receivables.index': { paramsTuple?: []; params?: {} }
    'receivable_cards.index': { paramsTuple?: []; params?: {} }
  }
  POST: {
    'clients.store': { paramsTuple?: []; params?: {} }
    'transactions.store': { paramsTuple?: []; params?: {} }
    'receivables.generate': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'receivable_cards.payment': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  PUT: {
    'clients.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'transactions.update': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
  DELETE: {
    'clients.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
    'transactions.destroy': { paramsTuple: [ParamValue]; params: {'id': ParamValue} }
  }
}
declare module '@adonisjs/core/types/http' {
  export interface RoutesList extends ScannedRoutes {}
}