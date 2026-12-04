describe('vite.config base', () => {
  afterEach(() => { delete process.env.BASE_PATH; vi.resetModules(); });
  it('usa "/" por padrão', async () => {
    const { default: config } = await import('./vite.config');
    expect(config.base).toBe('/');
  });
  it('usa BASE_PATH quando definido', async () => {
    process.env.BASE_PATH = '/IC-SPA/';
    const { default: config } = await import('./vite.config');
    expect(config.base).toBe('/IC-SPA/');
  });
});
