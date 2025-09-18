import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Applications from '../Applications';
import * as api from '../services/api';

// Mock the API module
vi.mock('../services/api');

describe('Applications Component', () => {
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
    },
    {
      id: 2,
      first_name: 'Jane',
      last_name: 'Smith',
      loan_amount: 15000,
      loan_type: 'Flexi-Loan',
      email: 'jane@example.com',
      company: 'Another Company',
      date_created: '2021-08-11',
      expiry_date: '2021-12-03',
      avatar: 'avatar2.jpg',
      loan_history: []
    }
  ];

  const mockPagination = {
    first: 'http://localhost:3001/api/applications?_page=1&_limit=5',
    prev: null,
    next: 'http://localhost:3001/api/applications?_page=2&_limit=5',
    last: 'http://localhost:3001/api/applications?_page=10&_limit=5'
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render applications on load', async () => {
    vi.mocked(api.fetchApplications).mockResolvedValue({
      data: mockApplications,
      pagination: mockPagination
    });

    render(<Applications />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('Test Company')).toBeInTheDocument();
      expect(screen.getByText('Another Company')).toBeInTheDocument();
    });
  });

  it('should display loading state', () => {
    vi.mocked(api.fetchApplications).mockImplementation(() => new Promise(() => {}));

    render(<Applications />);

    expect(screen.getByText('Loading applications...')).toBeInTheDocument();
  });

  it('should display error state', async () => {
    vi.mocked(api.fetchApplications).mockRejectedValue(new Error('Network error'));

    render(<Applications />);

    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument();
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
  });

  it('should load more applications when Load More button is clicked', async () => {
    const nextPageApplications = [
      {
        id: 3,
        first_name: 'Bob',
        last_name: 'Johnson',
        loan_amount: 20000,
        loan_type: 'Cash Advance',
        email: 'bob@example.com',
        company: 'Third Company',
        date_created: '2021-08-12',
        expiry_date: '2021-12-04',
        avatar: 'avatar3.jpg',
        loan_history: []
      }
    ];

    vi.mocked(api.fetchApplications)
      .mockResolvedValueOnce({
        data: mockApplications,
        pagination: mockPagination
      })
      .mockResolvedValueOnce({
        data: nextPageApplications,
        pagination: { ...mockPagination, next: null }
      });

    render(<Applications />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    const loadMoreButton = screen.getByText('Load More');
    fireEvent.click(loadMoreButton);

    await waitFor(() => {
      expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    });

    expect(api.fetchApplications).toHaveBeenCalledTimes(2);
    expect(api.fetchApplications).toHaveBeenLastCalledWith(2, 5);
  });

  it('should hide Load More button when no more pages available', async () => {
    vi.mocked(api.fetchApplications).mockResolvedValue({
      data: mockApplications,
      pagination: { ...mockPagination, next: null }
    });

    render(<Applications />);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    expect(screen.queryByText('Load More')).not.toBeInTheDocument();
  });

  it('should retry loading applications when retry button is clicked', async () => {
    vi.mocked(api.fetchApplications)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        data: mockApplications,
        pagination: mockPagination
      });

    render(<Applications />);

    await waitFor(() => {
      expect(screen.getByText('Error: Network error')).toBeInTheDocument();
    });

    const retryButton = screen.getByText('Retry');
    fireEvent.click(retryButton);

    await waitFor(() => {
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    expect(api.fetchApplications).toHaveBeenCalledTimes(2);
  });
});
