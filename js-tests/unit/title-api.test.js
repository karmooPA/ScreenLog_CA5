const { fetchTitleDetails } = require('../../src/main/resources/static/js/title-api.js');

describe('fetchTitleDetails', () => {
    let originalFetch;
    let request;

    beforeEach(() => {
        originalFetch = global.fetch;
        request = jest.fn();
    });

    afterEach(() => {
        global.fetch = originalFetch;
        jest.restoreAllMocks();
    });

    test('calls the endpoint once and returns the parsed JSON body', async () => {
        const body = { id: 'arrival', title: 'Arrival' };
        const json = jest.fn().mockResolvedValue(body);
        request.mockResolvedValue({ ok: true, json });

        await expect(fetchTitleDetails('arrival', request)).resolves.toEqual(body);
        expect(request).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledWith('/api/titles/arrival', { headers: { Accept: 'application/json' } });
        expect(json).toHaveBeenCalledTimes(1);
    });

    test('uses global fetch when no custom fetch implementation is provided', async () => {
        const body = { id: 'interstellar', title: 'Interstellar' };
        const json = jest.fn().mockResolvedValue(body);
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json });

        await expect(fetchTitleDetails('interstellar')).resolves.toEqual(body);
        expect(global.fetch).toHaveBeenCalledTimes(1);
        expect(global.fetch).toHaveBeenCalledWith('/api/titles/interstellar', { headers: { Accept: 'application/json' } });
        expect(json).toHaveBeenCalledTimes(1);
    });

    test('encodes special characters in the title id', async () => {
        request.mockResolvedValue({ ok: true, json: async () => ({}) });

        await fetchTitleDetails('a/b ?#', request);
        expect(request).toHaveBeenCalledTimes(1);
        expect(request).toHaveBeenCalledWith('/api/titles/a%2Fb%20%3F%23', { headers: { Accept: 'application/json' } });
    });

    test.each([
        [404, 'Title not found.'],
        [500, 'Could not load title details.']
    ])('handles HTTP %i error responses', async (status, message) => {
        const json = jest.fn();
        request.mockResolvedValue({ ok: false, status, json });

        await expect(fetchTitleDetails('missing', request)).rejects.toThrow(message);
        expect(request).toHaveBeenCalledTimes(1);
        expect(json).not.toHaveBeenCalled();
    });

    test.each(['', null, undefined, 42, {}])('rejects invalid id %p without calling fetch', async id => {
        await expect(fetchTitleDetails(id, request)).rejects.toThrow('A title id is required.');
        expect(request).not.toHaveBeenCalled();
    });

    test('rejects when fetch is unavailable', async () => {
        global.fetch = undefined;

        await expect(fetchTitleDetails('arrival')).rejects.toThrow('Fetch is not available in this environment.');
    });

    test('propagates asynchronous network errors', async () => {
        request.mockRejectedValue(new Error('Network failure'));

        await expect(fetchTitleDetails('arrival', request)).rejects.toThrow('Network failure');
        expect(request).toHaveBeenCalledTimes(1);
    });
});
