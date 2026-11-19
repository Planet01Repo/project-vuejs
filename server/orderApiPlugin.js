import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { ORDER_API_URL, ORDER_API_KEY } from '../src/constants/api.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const counterPath = path.join(root, 'data', 'order-sequence.json')
const CREATE_URL = process.env.ORDER_API_URL || ORDER_API_URL
const API_KEY = process.env.ORDER_API_KEY || ORDER_API_KEY

let queue = Promise.resolve()

function withLock(fn) {
  const run = queue.then(fn, fn)
  queue = run.then(() => { }, () => { })
  return run
}

function pad(n) {
  return String(n).padStart(2, '0')
}

function formatOrderNumber(num, prefix = 'Demo-') {
  const n = Number(num) || 1
  return `${prefix}${String(n).padStart(3, '0')}`
}

function stamp(date, withTime) {
  const day = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
  if (!withTime) return `${day}T00:00:00`
  return `${day}T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString() || '{}'
      try { resolve(JSON.parse(raw)) } catch { reject(new Error('Invalid JSON body')) }
    })
    req.on('error', reject)
  })
}

async function readCounter() {
  try {
    const parsed = JSON.parse(await fs.readFile(counterPath, 'utf8'))
    const nextOrderNumber = Number(parsed.nextOrderNumber)
    return {
      branchId: String(parsed.branchId || '1'),
      prefix: String(parsed.prefix !== undefined ? parsed.prefix : 'Demo-'),
      nextOrderNumber: Number.isFinite(nextOrderNumber) && nextOrderNumber > 0 ? nextOrderNumber : 1,
      lastOrderNumber: parsed.lastOrderNumber || null,
      updatedAt: parsed.updatedAt || null
    }
  } catch {
    return { branchId: '1', prefix: 'Demo-', nextOrderNumber: 1, lastOrderNumber: null, updatedAt: null }
  }
}

async function saveCounter(counter) {
  await fs.mkdir(path.dirname(counterPath), { recursive: true })
  await fs.writeFile(counterPath, JSON.stringify(counter, null, 2) + '\n')
}

function buildPayload(counter, lines, customer = {}) {
  const now = new Date()
  const orderDate = stamp(now, false)
  const actualOrderDate = stamp(now, true)
  const prefix = customer.prefix !== undefined ? String(customer.prefix) : (counter.prefix || 'Demo-')
  const orderNumber = formatOrderNumber(counter.nextOrderNumber, prefix)
  const branchId = String(customer.branchId || counter.branchId || '1')

  let total = 0

  const order_lines = lines.map((line, index) => {
    const qty = Math.max(1, Number(line.qty) || 1)
    const unitPrice = Number(line.price) || 0
    const linePrice = Math.round(unitPrice * qty * 100) / 100
    total += linePrice

    const taxAmt = Number(line.taxAmt || line.OrdLineTaxAmt || 0)
    const description = String(line.description || line.name || `Line ${index + 1}`)
    const productCode = String(line.productCode || line.ProductCode || line.code || line.id || `PROD${index + 1}`)

    return {
      Location_Code: branchId,
      Order_Number: orderNumber,
      Order_Date: orderDate,
      Line_Number: index + 1,
      Order_Line_Status_Code: 2,
      OrdLineQty: qty,
      OrdLineTaxAmt: taxAmt,
      ProductCode: productCode,
      OrdLineFinalPrice: linePrice,
      OrdLineDescription: description,
      OrdLineNetPrice: linePrice
    }
  })

  // Order_Type: 0 = delivery COD, 1 = paid card
  let orderType = '0'
  if (String(customer.orderType) === '1' || customer.orderType === 'card' || customer.orderType === 'paid') {
    orderType = '1'
  } else if (String(customer.orderType) === '0' || customer.orderType === 'delivery' || customer.orderType === 'cod') {
    orderType = '0'
  } else if (customer.orderType !== undefined && customer.orderType !== '') {
    orderType = String(customer.orderType)
  }

  const paymentDesc = orderType === '1' ? 'Card' : 'COD'
  const billNumber = String(customer.billNumber || '4786243463')
  const comments = customer.comments?.trim()
    || (customer.notes?.trim() ? `[Notes:${customer.notes}], [PaymentType:${paymentDesc}]` : `(24.81332165, 67.0523804) [From:foodpanda], [PaymentType:${paymentDesc}], [WEBID:6329007]`)

  const order = {
    Location_Code: branchId,
    Order_Number: orderNumber,
    Bill_Number: billNumber,
    Order_Date: orderDate,
    CustomerCode: Number(customer.customerCode) || 45058,
    CustomerName: customer.name?.trim() || 'hasan customer',
    CustomerPhone: customer.phone?.trim() || '03753261772',
    CustomerPhoneExtension: String(customer.phoneExtension || ''),
    CustomerAddress: customer.address?.trim() || '37/2/10TH ST/37/2 KHAYABANEMUJAHID KARACHI SOUTH ',
    CustomerComments: comments,
    ActualOrderDate: actualOrderDate,
    Order_Status_Code: 2,
    OrderFinalPrice: Math.round(total * 100) / 100,
    Order_Type_Code: customer.orderTypeCode || 'P',
    CustomerLatitude: String(customer.latitude || '24.878787210331318'),
    CustomerLongitude: String(customer.longitude || '67.06591643770925'),
    Order_Type: orderType
  }

  return {
    order,
    order_lines
  }
}

function send(res, status, body) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(body))
}

async function handleCreate(req, res) {
  if (req.method !== 'POST') {
    send(res, 405, { message: 'Method not allowed' })
    return
  }

  let body
  try {
    body = await readBody(req)
  } catch (error) {
    send(res, 400, { message: error.message })
    return
  }

  const lines = Array.isArray(body.lines) ? body.lines.filter((line) => line && (line.name || line.productCode)) : []
  if (!lines.length) {
    send(res, 400, { message: 'Cart is empty.' })
    return
  }

  const customer = body.customer || {}
  const isMock = body.mockMode === true || process.env.MOCK_ORDER_API === 'true'

  await withLock(async () => {
    const counter = await readCounter()
    const payload = buildPayload(counter, lines, customer)

    // Demo / Mock mode simulation (increments sequence and returns preview without calling upstream)
    if (isMock) {
      const next = {
        branchId: payload.order.Location_Code,
        prefix: counter.prefix || 'Demo-',
        nextOrderNumber: counter.nextOrderNumber + 1,
        lastOrderNumber: counter.nextOrderNumber,
        lastFormattedOrderNumber: payload.order.Order_Number,
        updatedAt: new Date().toISOString()
      }
      await saveCounter(next)

      send(res, 200, {
        success: true,
        mocked: true,
        orderNumber: payload.order.Order_Number,
        branchId: next.branchId,
        total: payload.order.OrderFinalPrice,
        payloadSent: payload,
        upstream: { message: 'Demo mode: Order created and sequence incremented successfully.' }
      })
      return
    }

    const targetUrl = (body.apiUrl && String(body.apiUrl).trim()) || CREATE_URL
    let upstream
    let upstreamText = ''
    try {
      console.log(`[OrderAPI] Forwarding order to upstream: ${targetUrl}`)
      upstream = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Authorization-API-KEY': API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(15000)
      })
      upstreamText = await upstream.text()
    } catch (error) {
      send(res, 502, {
        message: `Order API is unreachable: ${error.message}`,
        targetUrl,
        payloadSent: payload
      })
      return
    }

    let upstreamBody = upstreamText
    try { upstreamBody = upstreamText ? JSON.parse(upstreamText) : null } catch { /* keep text */ }

    if (!upstream.ok) {
      const message = (upstreamBody && (upstreamBody.message || upstreamBody.error || upstreamBody.msg)) || upstreamText || `Order API returned HTTP ${upstream.status}`
      send(res, upstream.status, {
        message,
        targetUrl,
        upstream: upstreamBody,
        payloadSent: payload
      })
      return
    }

    // Success: increment order number in data/order-sequence.json
    const next = {
      branchId: payload.order.Location_Code,
      prefix: counter.prefix || 'Demo-',
      nextOrderNumber: counter.nextOrderNumber + 1,
      lastOrderNumber: counter.nextOrderNumber,
      lastFormattedOrderNumber: payload.order.Order_Number,
      updatedAt: new Date().toISOString()
    }
    await saveCounter(next)

    send(res, 200, {
      success: true,
      orderNumber: payload.order.Order_Number,
      branchId: next.branchId,
      total: payload.order.OrderFinalPrice,
      targetUrl,
      upstream: upstreamBody,
      payloadSent: payload
    })
  })
}

async function handleSequence(req, res) {
  if (req.method === 'GET') {
    const counter = await readCounter()
    send(res, 200, {
      ...counter,
      apiUrl: CREATE_URL,
      formattedOrderNumber: formatOrderNumber(counter.nextOrderNumber, counter.prefix || 'Demo-')
    })
    return
  }

  if (req.method === 'POST') {
    let body
    try { body = await readBody(req) } catch { body = {} }
    await withLock(async () => {
      const counter = await readCounter()
      if (body.nextOrderNumber !== undefined) {
        const num = Number(body.nextOrderNumber)
        if (Number.isFinite(num) && num > 0) counter.nextOrderNumber = num
      }
      if (body.prefix !== undefined) {
        counter.prefix = String(body.prefix)
      }
      if (body.branchId) {
        counter.branchId = String(body.branchId)
      }
      counter.updatedAt = new Date().toISOString()
      await saveCounter(counter)
      send(res, 200, {
        ...counter,
        formattedOrderNumber: formatOrderNumber(counter.nextOrderNumber, counter.prefix || 'Demo-')
      })
    })
    return
  }

  send(res, 405, { message: 'Method not allowed' })
}

export function orderApiPlugin() {
  const attach = (server) => {
    server.middlewares.use('/api/local/order/create', (req, res) => {
      handleCreate(req, res).catch((error) => {
        if (!res.headersSent) send(res, 500, { message: error.message || 'Could not create the order.' })
      })
    })

    server.middlewares.use('/api/local/order/sequence', (req, res) => {
      handleSequence(req, res).catch((error) => {
        if (!res.headersSent) send(res, 500, { message: error.message || 'Could not manage order sequence.' })
      })
    })
  }

  return {
    name: 'local-order-api',
    configureServer: attach,
    configurePreviewServer: attach
  }
}
