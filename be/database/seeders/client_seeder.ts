import { BaseSeeder } from '@adonisjs/lucid/seeders'
import Client from '#models/client'

export default class extends BaseSeeder {
  public async run() {
    await Client.createMany([
      {
        name: 'PT Maju Jaya',
      },
      {
        name: 'CV Sumber Rejeki',
      },
    ])
  }
}
