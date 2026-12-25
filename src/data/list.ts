import { getCollection } from 'astro:content';
import { order } from './requests';
export const list = async () => (await getCollection('articles')).sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
export const overkill = (o: Record<string, number>) => Object.values(o).reduce((a, b) => a + b, 0);
