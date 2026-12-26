import { useSearchParams } from 'react-router-dom'
import { useStore } from '../lib/store'
import { AREAS } from '../lib/seed'
import { Empty, Skeletons, useFakeLoading } from '../components/ui'
import ProviderCard from '../components/ProviderCard'

const PER_PAGE = 4

export default function Providers() {
  const { db, rating, isPublic } = useStore()
  const [params, setParams] = useSearchParams()
  const get = (k) => params.get(k) || ''
  const set = (key, value) => {
    const next = new URLSearchParams(params)
    value ? next.set(key, value) : next.delete(key)
    if (key !== 'page') next.delete('page')
    setParams(next, { replace: true })
  }
  const loading = useFakeLoading(`${get('category')}|${get('area')}|${get('page')}`)

  const q = get('q').toLowerCase()
  const price = (p) => Math.min(...db.services.filter((s) => s.providerId === p.id && s.active).map((s) => s.price))
  const results = db.providers
    .filter(isPublic)
    .filter((p) => {
      const services = db.services.filter((s) => s.providerId === p.id && s.active)
      const category = db.categories.find((c) => c.id === p.categoryId)
      return (
        (!q || [p.name, category?.name, ...services.map((s) => s.title)].join(' ').toLowerCase().includes(q)) &&
        (!get('category') || p.categoryId === Number(get('category'))) &&
        (!get('area') || p.area === get('area')) &&
        (!get('max') || price(p) <= Number(get('max'))) &&
        (!get('rating') || rating(p.id).avg >= Number(get('rating')))
      )
    })
    .sort((a, b) => (get('sort') === 'price' ? price(a) - price(b) : rating(b.id).avg - rating(a.id).avg))

  const pages = Math.max(1, Math.ceil(results.length / PER_PAGE))
  const page = Math.min(Number(get('page')) || 1, pages)
  const select = (key, label, options) => (
    <select className="input" value={get(key)} onChange={(e) => set(key, e.target.value)} aria-label={label}>
      <option value="">{label}</option>
      {options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
    </select>
  )

  return (
    <div className="page">
      <h1 className="mb-4 text-3xl font-bold">Find services</h1>
      <div className="card mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <input className="input lg:col-span-2" placeholder="Search name or service" value={get('q')} onChange={(e) => set('q', e.target.value)} aria-label="Search" />
        {select('category', 'All categories', db.categories.filter((c) => c.active).map((c) => [c.id, c.name]))}
        {select('area', 'All areas', AREAS.map((a) => [a, a]))}
        {select('max', 'Any price', [[300, 'Up to ₹300'], [600, 'Up to ₹600'], [1500, 'Up to ₹1500']])}
        {select('rating', 'Any rating', [[4, '4+ stars'], [5, '5 stars']])}
        {select('sort', 'Sort: rating', [['price', 'Sort: price']])}
      </div>

      {loading ? <Skeletons n={PER_PAGE} /> : results.length === 0 ? (
        <Empty text="No providers match your filters."><button className="btn-outline" onClick={() => setParams({})}>Clear filters</button></Empty>
      ) : (
        <>
          <p className="mb-3 text-sm text-slate-500">{results.length} provider{results.length > 1 ? 's' : ''} found</p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {results.slice((page - 1) * PER_PAGE, page * PER_PAGE).map((p) => <ProviderCard key={p.id} provider={p} />)}
          </div>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button className="btn-outline" disabled={page === 1} onClick={() => set('page', String(page - 1))}>Previous</button>
            <span className="text-sm">Page {page} of {pages}</span>
            <button className="btn-outline" disabled={page === pages} onClick={() => set('page', String(page + 1))}>Next</button>
          </div>
        </>
      )}
    </div>
  )
}
