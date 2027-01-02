import { navigate } from '../../../../core/routing/useRoute.ts';
import type { Item } from '../../data/roadmap-loader.ts';

export const openPage = (item: Item) => navigate({ name: item.kind, id: item.id });
