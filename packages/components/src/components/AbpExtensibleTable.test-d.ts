import { expectTypeOf, test } from 'vitest';
import type AbpExtensibleTable from './AbpExtensibleTable.vue';
import type { AbpExtensibleRow, EntityProp } from '../index.js';
interface Book {
  id: string;
  title: string;
}
type TableSlots = NonNullable<Parameters<typeof AbpExtensibleTable<Book>>[1]>['slots'];
test('custom table row actions retain the record and index types', () => {
  expectTypeOf<Parameters<NonNullable<TableSlots['actions']>>[0]>().toEqualTypeOf<{
    row: Book;
    index: number;
  }>();
});
test('custom content retains resolved cell and record types', () => {
  expectTypeOf<Parameters<NonNullable<TableSlots['content']>>[0]>().toEqualTypeOf<{
    rows: AbpExtensibleRow<Book>[];
    props: EntityProp<Book>[];
  }>();
});
