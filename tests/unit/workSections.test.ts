import { describe, it, expect } from 'vitest';
import { workSections, paragraphs } from '@/lib/workSections';
import { works } from '@/content/works';

const empty = { ...works[0], overview: '', tech: [], challenges: [], links: [], numbers: [], screenshots: [] };

describe('workSections', () => {
  it('full work shows all four', () => expect(workSections(works[0])).toEqual(['overview', 'tech', 'challenges', 'links']));
  it('forest has no links', () => expect(workSections(works[1])).toEqual(['overview', 'tech', 'challenges']));
  it('empty work shows nothing', () => expect(workSections(empty)).toEqual([]));
  it('numbers alone keep overview', () => expect(workSections({ ...empty, numbers: [{ label: 'a', value: '1' }] })).toEqual(['overview']));
});

describe('paragraphs', () => {
  it('drops blank lines', () => expect(paragraphs('a\n\n b \n')).toEqual(['a', 'b']));
});
