// The list API returns a total but no aggregates. Read every page before displaying totals.
export async function readList(request: (params: any) => Promise<any>, filter: unknown, sort: unknown) {
  const data: any[] = []
  while (true) {
    const { data: page } = await request({ skip: data.length, limit: 500, filter, sort })
    if (!page.data.length && data.length < page.total) throw new Error('Получены неполные данные')
    data.push(...page.data)
    if (data.length >= page.total) {
      if (data.length !== page.total || new Set(data.map((row) => row.id)).size !== data.length)
        throw new Error('Список изменился. Обновите данные.')
      return { data, total: data.length }
    }
  }
}
