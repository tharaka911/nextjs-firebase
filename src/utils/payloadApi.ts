import { User } from 'firebase/auth';

interface PayloadResponse<T = unknown> {
  docs?: T[];
  doc?: T;
  [key: string]: unknown;
}

class PayloadAPI {
  constructor(private baseURL: string = '/api/payload') {}

  async makeAuthenticatedRequest(endpoint: string, options: RequestInit = {}, firebaseUser: User): Promise<PayloadResponse> {
    try {
      // Get fresh Firebase ID token
      const idToken = await firebaseUser.getIdToken();
      
      const response = await fetch(`${this.baseURL}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
          ...options.headers,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API Request failed:', error);
      throw error;
    }
  }

  // Get current user profile from Payload
  async getCurrentUser(firebaseUser: User): Promise<PayloadResponse> {
    return this.makeAuthenticatedRequest('/users/me', {}, firebaseUser);
  }

  // Create a new document
  async createDocument(collection: string, data: Record<string, unknown>, firebaseUser: User): Promise<PayloadResponse> {
    return this.makeAuthenticatedRequest(`/${collection}`, {
      method: 'POST',
      body: JSON.stringify(data),
    }, firebaseUser);
  }

  // Get documents with optional query
  async getDocuments(collection: string, query: Record<string, string> = {}, firebaseUser: User): Promise<PayloadResponse> {
    const searchParams = new URLSearchParams(query);
    return this.makeAuthenticatedRequest(
      `/${collection}?${searchParams}`,
      {},
      firebaseUser
    );
  }

  // Update a document
  async updateDocument(collection: string, id: string, data: Record<string, unknown>, firebaseUser: User): Promise<PayloadResponse> {
    return this.makeAuthenticatedRequest(`/${collection}/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }, firebaseUser);
  }

  // Delete a document
  async deleteDocument(collection: string, id: string, firebaseUser: User): Promise<PayloadResponse> {
    return this.makeAuthenticatedRequest(`/${collection}/${id}`, {
      method: 'DELETE',
    }, firebaseUser);
  }

  // Upload media
  async uploadMedia(file: File, firebaseUser: User): Promise<PayloadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const idToken = await firebaseUser.getIdToken();
    
    const response = await fetch(`${this.baseURL}/media`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${idToken}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return await response.json();
  }
}

export default new PayloadAPI();