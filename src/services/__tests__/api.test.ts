import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fetchApplications } from '../api';

// Mock fetch
global.fetch = vi.fn();

describe('API Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should fetch applications successfully', async () => {
    const mockApplications = [
      {
        id: 1,
        first_name: 'John',
        last_name: 'Doe',
        loan_amount: 10000,
        loan_type: 'Business Loan',
        email: 'john@example.com',
        company: 'Test Company',
        date_created: '2021-08-10',
        expiry_date: '2021-12-02',
        avatar: 'avatar.jpg',
        loan_history: []
      }
    ];

    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue(mockApplications),
      headers: {
        get: vi.fn().mockReturnValue('<http://localhost:3001/api/applications?_page=1&_limit=5>; rel="first", <http://localhost:3001/api/applications?_page=2&_limit=5>; rel="next"')
      }
    };

    (global.fetch as any).mockResolvedValue(mockResponse);

    const result = await fetchApplications(1, 5);

    expect(global.fetch).toHaveBeenCalledWith('http://localhost:3001/api/applications?_page=1&_limit=5');
    expect(result.data).toEqual(mockApplications);
    expect(result.pagination).toBeDefined();
    expect(result.pagination?.first).toBe('http://localhost:3001/api/applications?_page=1&_limit=5');
    expect(result.pagination?.next).toBe('http://localhost:3001/api/applications?_page=2&_limit=5');
  });

  it('should handle fetch errors', async () => {
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    await expect(fetchApplications(1, 5)).rejects.toThrow('Network error');
  });

  it('should handle HTTP errors', async () => {
    const mockResponse = {
      ok: false,
      status: 500
    };

    (global.fetch as any).mockResolvedValue(mockResponse);

    await expect(fetchApplications(1, 5)).rejects.toThrow('HTTP error! status: 500');
  });

  it('should parse pagination metadata correctly', async () => {
    const mockApplications = [];
    const linkHeader = '<http://localhost:3001/api/applications?_page=1&_limit=5>; rel="first", <http://localhost:3001/api/applications?_page=2&_limit=5>; rel="next", <http://localhost:3001/api/applications?_page=10&_limit=5>; rel="last"';

    const mockResponse = {
      ok: true,
      json: vi.fn().mockResolvedValue(mockApplications),
      headers: {
        get: vi.fn().mockReturnValue(linkHeader)
      }
    };

    (global.fetch as any).mockResolvedValue(mockResponse);

    const result = await fetchApplications(1, 5);

    expect(result.pagination?.first).toBe('http://localhost:3001/api/applications?_page=1&_limit=5');
    expect(result.pagination?.next).toBe('http://localhost:3001/api/applications?_page=2&_limit=5');
    expect(result.pagination?.last).toBe('http://localhost:3001/api/applications?_page=10&_limit=5');
  });
});
