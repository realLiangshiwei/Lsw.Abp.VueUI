import type { MarkdownRenderer } from 'vitepress';

/** Keep column labels available when a narrow article stacks the cells of a row. */
export function labelTables(md: MarkdownRenderer): void {
  // VitePress hard-codes a focusable, horizontally scrolling table and drops token attributes.
  md.renderer.rules.table_open = (tokens, index, options, _env, renderer) =>
    renderer.renderToken(tokens, index, options);
  md.core.ruler.after('inline', 'doc-table-labels', ({ tokens }) => {
    const labels: string[] = [];
    let column = 0;
    for (const [index, token] of tokens.entries()) {
      switch (token.type) {
        case 'table_open':
          labels.length = 0;
          token.attrJoin('class', 'doc-table');
          break;
        case 'th_open':
          token.attrSet('scope', 'col');
          labels.push(tokens[index + 1]?.children?.map(part => part.content).join('') ?? '');
          break;
        case 'tr_open':
          column = 0;
          break;
        case 'td_open':
          token.attrSet('data-label', labels[column++] ?? '');
          break;
      }
    }
  });
}
