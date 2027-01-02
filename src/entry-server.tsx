import {renderToString} from 'react-dom/server';
import App from './App.tsx';

export function renderRoute(url: string): string {
  const parsed = new URL(url, 'https://tradedocgen.com');
  return renderToString(<App initialPath={parsed.pathname} initialSearch={parsed.search} />);
}
