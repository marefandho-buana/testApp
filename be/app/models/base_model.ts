import { BaseModel, beforeCreate } from '@adonisjs/lucid/orm'
import { v4 as uuid } from 'uuid'

export default class AppBaseModel extends BaseModel {
  @beforeCreate()
  public static assignUuid(model: AppBaseModel) {
    if (!model.$attributes.id) {
      model.$attributes.id = uuid()
    }
  }
}
