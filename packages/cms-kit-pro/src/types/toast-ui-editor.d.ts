// The upstream export map omits its types condition; keep the adapter private.
declare module '@toast-ui/editor' {
  export default class Editor {
    constructor(options: {
      el: HTMLElement;
      initialValue: string;
      initialEditType: 'wysiwyg' | 'markdown';
      previewStyle: 'vertical' | 'tab';
      height: string;
      usageStatistics: boolean;
      language?: string | undefined;
      theme?: string | undefined;
      events: { change(): void };
    });
    getHTML(): string;
    setHTML(value: string, cursorToEnd?: boolean): void;
    destroy(): void;
  }
}
declare module '*.css';

declare module '@toast-ui/editor/dist/i18n/*';
