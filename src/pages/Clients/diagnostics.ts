import type { IClient } from '../../interfaces'

function clean(value?: string) {
  return value?.trim().replace(/\s+/g, ' ') ?? ''
}

export function subscriberAddress(c: IClient) {
  const h = c.house
  const building = clean(h?.additionalNumber)
  const porch = clean(h?.porch)
  const apartment = clean(c.apartmentNumber)
  return [
    clean(h?.address), clean(h?.number),
    /^\d+$/.test(building) ? 'к' + building : building,
    /^\d+$/.test(porch) ? 'подъезд ' + porch : porch,
    apartment && (/^кв[.\s\d]/i.test(apartment) ? apartment : 'кв. ' + apartment)
  ].filter(Boolean).join(' ')
}

export function diagnostics(c: IClient, origin: string) {
  const port = clean(c.hwPort)
  return [
    subscriberAddress(c),
    port && (/^порт(?:\s|$)/i.test(port) ? port : 'порт ' + port),
    clean(c.login),
    clean(c.macAddress),
    clean(c.greyAddress?.address),
    clean(c.whiteAddress?.address),
    new URL('/clients/' + c.id, origin).href
  ].filter(Boolean).join('\n')
}
