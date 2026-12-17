import type { Archetype } from '../domain/selector';

export interface Found { field: string; value: string; confidence: number }
export interface Seed { archetype: Archetype; maps: Found[]; photo: Found[] }
const f = (field: string, value: string, confidence = 0.95): Found => ({ field, value, confidence });

/** Invented sample businesses for the offline demo. None of these are real. */
export const SEEDS: Record<string, Seed> = {
  cafe: {
    archetype: 'cafe',
    maps: [f('name', 'Katta Chai House'), f('address', 'Kothrud, Pune 411038'), f('phone', '9800000001'), f('hours', '10 am - 10 pm'), f('review.1', 'Sample review: the chai is always hot.')],
    photo: [f('hours', '9 am - 10 pm', 0.7), f('price.cutting-chai', '₹15'), f('price.bun-maska', '₹40'), f('price.poha', '₹35', 0.6)],
  },
  salon: {
    archetype: 'salon',
    maps: [f('name', 'Mohini Salon'), f('address', 'Aundh, Pune 411007'), f('phone', '9800000002'), f('hours', '10 am - 8 pm'), f('review.1', 'Sample review: neat work and on time.')],
    photo: [f('price.haircut', '₹250'), f('price.facial', '₹800'), f('price.hair-spa', '₹600', 0.65)],
  },
  coaching: {
    archetype: 'coaching',
    maps: [f('name', 'Saraswati Classes'), f('address', 'Sadashiv Peth, Pune 411030'), f('phone', '9800000003'), f('hours', '7 am - 9 pm'), f('faculty', 'Sample teacher: A. Kulkarni, Maths'), f('faq.do-you-have-weekend-batches', 'Yes, on Saturday and Sunday.')],
    photo: [f('price.class-10-maths', '₹1,500'), f('price.class-12-physics', '₹2,000')],
  },
  'sparse-adversarial': {
    archetype: 'cafe',
    maps: [f('name', 'Corner Stall', 0.6), f('address', 'Hadapsar, Pune', 0.5)],
    photo: [],
  },
};
