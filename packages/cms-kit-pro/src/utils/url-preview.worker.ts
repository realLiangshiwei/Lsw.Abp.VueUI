const worker = globalThis as unknown as {
  onmessage: (event: MessageEvent<{ source: string; target: string; input: string }>) => void;
  postMessage(value: { output?: string; error?: boolean }): void;
};
worker.onmessage = ({ data }) => {
  try {
    const pattern = new RegExp(data.source, 'i');
    worker.postMessage(
      pattern.test(data.input) ? { output: data.input.replace(pattern, data.target) } : {},
    );
  } catch {
    worker.postMessage({ error: true });
  }
};
