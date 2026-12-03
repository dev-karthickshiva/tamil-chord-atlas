import { describe, expect, it } from 'vitest'
import { emptyFilters, filterSongs, normalize, type Song } from './catalog'
const songs: Song[] = [
  { id: '1', title: 'கௌரி', aliases: ['Gowri  Song'], film: 'Film A', composer: 'Composer A', singers: ['Singer A', 'Singer B'], vocalCategory: 'mixed' },
  { id: '2', title: 'Another', aliases: ['Other'], film: 'Film B', composer: 'Composer B', singers: ['Singer A'], vocalCategory: 'female' },
]
describe('catalog search', () => {
  it('normalizes Tamil unicode, spacing and case', () => {
    expect(normalize('  கௌரி ')).toBe(normalize('கௌரி'))
    expect(filterSongs(songs, ' GOWRI   s ', emptyFilters).map(s => s.id)).toEqual(['1'])
    expect(filterSongs(songs, 'கௌ', emptyFilters).map(s => s.id)).toEqual(['1'])
  })
  it('combines metadata filters and prefix search', () => {
    expect(filterSongs(songs, 'film', { ...emptyFilters, singer: 'Singer A', composer: 'Composer B', vocalCategory: 'female' }).map(s => s.id)).toEqual(['2'])
    expect(filterSongs(songs, 'other', { ...emptyFilters, film: 'Film A' })).toEqual([])
  })
})
