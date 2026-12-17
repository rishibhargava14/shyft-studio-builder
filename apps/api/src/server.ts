import { createApp } from './app';
import { MockProvider } from './providers/mock';

const port = Number(process.env.PORT) || 4000;
createApp(new MockProvider()).listen(port, () => console.log(`API on http://localhost:${port}`));
