import { useEffect, useMemo, useState } from 'react'
import { Alert, Box, Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material'
import { emptyFilters, filterSongs, loadCatalog, type Filters, type Song } from './catalog'
const pageSize = 12
export default function Catalog() {
  const [songs, setSongs] = useState<Song[]>([])
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  const [attempt, setAttempt] = useState(0)
  const [term, setTerm] = useState('')
  const [filters, setFilters] = useState<Filters>(emptyFilters)
  const [page, setPage] = useState(1)
  useEffect(() => { let active = true; loadCatalog().then(data => { if (active) { setSongs(data); setStatus('ready') } }).catch(() => { if (active) setStatus('error') }); return () => { active = false } }, [attempt])
  const results = useMemo(() => filterSongs(songs, term, filters), [songs, term, filters])
  const options = (field: keyof Filters) => Array.from(new Set(songs.flatMap(s => field === 'singer' ? s.singers : [s[field]]).filter(Boolean))).sort((a, b) => a.localeCompare(b))
  const reset = () => { setTerm(''); setFilters(emptyFilters); setPage(1) }
  return <Box component="section" aria-labelledby="catalog-heading" sx={{ mb: 10 }}>
    <Typography id="catalog-heading" variant="h4" component="h2" sx={{ mb: 2, fontWeight: 700 }}>Explore the collection</Typography>
    <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 } }}>
      <Stack spacing={2}>
        <TextField label="Search songs" placeholder="Title, alias, film, composer or singer" fullWidth value={term} onChange={e => { setTerm(e.target.value); setPage(1) }} />
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          {([['composer', 'Composer'], ['singer', 'Singer'], ['film', 'Film or album'], ['vocalCategory', 'Vocal category']] as const).map(([field, label]) => <TextField key={field} select fullWidth label={label} value={filters[field]} onChange={e => { setFilters({ ...filters, [field]: e.target.value }); setPage(1) }}><MenuItem value="">All</MenuItem>{options(field).map(value => <MenuItem key={value} value={value}>{value}</MenuItem>)}</TextField>)}
        </Stack>
        {status === 'loading' && <Typography role="status">Loading songs…</Typography>}
        {status === 'error' && <Alert severity="error" action={<Button color="inherit" onClick={() => { setStatus('loading'); setAttempt(n => n + 1) }}>Retry</Button>}>Unable to load the catalog. Check your connection and try again.</Alert>}
        {status === 'ready' && <Box aria-live="polite">{results.length === 0 ? <><Typography>{songs.length === 0 ? 'No published songs are available yet.' : 'No songs match your search and filters.'}</Typography>{songs.length > 0 && <Button onClick={reset}>Clear search and filters</Button>}</> : <><Typography color="text.secondary" sx={{ mb: 1 }}>{results.length} {results.length === 1 ? 'song' : 'songs'} found</Typography><Stack spacing={1}>{results.slice((page - 1) * pageSize, page * pageSize).map(song => <Paper key={song.id} variant="outlined" sx={{ p: 2 }}><Typography component="h3" variant="h6">{song.title}</Typography><Typography color="text.secondary">{[song.film, song.composer, song.singers.join(', ')].filter(Boolean).join(' · ') || 'Details not available'}</Typography></Paper>)}</Stack><Stack direction="row" spacing={2} sx={{ mt: 2, alignItems: 'center' }}><Button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button><Typography>Page {page} of {Math.ceil(results.length / pageSize)}</Typography><Button disabled={page * pageSize >= results.length} onClick={() => setPage(page + 1)}>Next</Button></Stack></>}</Box>}
      </Stack>
    </Paper>
  </Box>
}
