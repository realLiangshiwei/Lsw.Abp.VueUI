import { expectTypeOf, test } from 'vitest';
import type { RowAction } from '../models/actions.js';
import type AbpGridActions from './AbpGridActions.vue';

interface Book {
  id: string;
  title: string;
}

type GridProps = Parameters<typeof AbpGridActions<Book>>[0];
type GridSlots = NonNullable<Parameters<typeof AbpGridActions<Book>>[1]>['slots'];

test('custom action triggers retain the row type and an accessible label', () => {
  expectTypeOf<GridProps['actions']>().toEqualTypeOf<readonly RowAction<Book>[] | undefined>();
  expectTypeOf<GridProps['ariaLabel']>().toEqualTypeOf<string | undefined>();
  expectTypeOf<NonNullable<GridSlots['trigger']>>().parameters.toEqualTypeOf<[]>();
});
