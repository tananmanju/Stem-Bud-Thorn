export interface Application {
  id: number;
  first_name: string;
  last_name: string;
  loan_amount: number;
  loan_type: string;
  email: string;
  company: string;
  date_created: string;
  expiry_date: string;
  avatar: string;
  loan_history: LoanHistory[];
}

export interface LoanHistory {
  loan_started: string;
  loan_ended: string;
  principle: number;
  interest_rate: number;
  interest: number;
}

export interface ApplicationsResponse {
  applications: Application[];
}

export interface PaginationMeta {
  first: string;
  prev: string | null;
  next: string | null;
  last: string;
}

const API_BASE_URL = 'http://localhost:3001/api';

export const fetchApplications = async (page: number = 1, limit: number = 5): Promise<{
  data: Application[];
  pagination: PaginationMeta | null;
}> => {
  try {
    const response = await fetch(`${API_BASE_URL}/applications?_page=${page}&_limit=${limit}`);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: Application[] = await response.json();
    
    // Parse pagination metadata from Link header
    const linkHeader = response.headers.get('Link');
    let pagination: PaginationMeta | null = null;
    
    if (linkHeader) {
      const links = linkHeader.split(',').map(link => link.trim());
      pagination = {
        first: '',
        prev: null,
        next: null,
        last: ''
      };
      
      links.forEach(link => {
        const [url, rel] = link.split(';');
        const cleanUrl = url.replace(/[<>]/g, '').trim();
        const cleanRel = rel.replace(/rel="([^"]*)"/, '$1').trim();
        
        switch (cleanRel) {
          case 'first':
            pagination!.first = cleanUrl;
            break;
          case 'prev':
            pagination!.prev = cleanUrl;
            break;
          case 'next':
            pagination!.next = cleanUrl;
            break;
          case 'last':
            pagination!.last = cleanUrl;
            break;
        }
      });
    }

    return { data, pagination };
  } catch (error) {
    console.error('Error fetching applications:', error);
    throw error;
  }
};
