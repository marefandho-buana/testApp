import type { HttpContext } from '@adonisjs/core/http'
import Client from '#models/client'

export default class ClientsController {
  public async index({ response }: HttpContext) {
    const clients = await Client.query().orderBy('created_at', 'desc')

    return response.ok({
      message: 'Clients fetched successfully',
      data: clients,
    })
  }

  public async store({ request, response }: HttpContext) {
    const payload = request.only(['name'])

    if (!payload.name) {
      return response.badRequest({
        message: 'Name is required',
      })
    }

    const client = await Client.create({
      name: payload.name,
    })

    return response.created({
      message: 'Client created successfully',
      data: client,
    })
  }

  public async update({ params, request, response }: HttpContext) {
    const client = await Client.find(params.id)

    if (!client) {
      return response.notFound({
        message: 'Client not found',
      })
    }

    const payload = request.only(['name'])

    if (!payload.name) {
      return response.badRequest({
        message: 'Name is required',
      })
    }

    client.name = payload.name
    await client.save()

    return response.ok({
      message: 'Client updated successfully',
      data: client,
    })
  }

  public async destroy({ params, response }: HttpContext) {
    const client = await Client.find(params.id)

    if (!client) {
      return response.notFound({
        message: 'Client not found',
      })
    }

    await client.delete()

    return response.ok({
      message: 'Client deleted successfully',
    })
  }
}
