import { useState, useCallback } from 'react';
import { User } from 'firebase/auth';
import { useAuth } from '@/contexts/AuthContext';
import payloadAPI from '@/utils/payloadApi';

interface PayloadResponse<T = unknown> {
  docs?: T[];
  doc?: T;
  [key: string]: unknown;
}

interface UsePayloadAPIReturn {
  user: User | null;
  loading: boolean;
  error: string | null;
  getCurrentUser: () => Promise<PayloadResponse>;
  createDocument: (collection: string, data: Record<string, unknown>) => Promise<PayloadResponse>;
  getDocuments: (collection: string, query?: Record<string, string>) => Promise<PayloadResponse>;
  updateDocument: (collection: string, id: string, data: Record<string, unknown>) => Promise<PayloadResponse>;
  deleteDocument: (collection: string, id: string) => Promise<PayloadResponse>;
  uploadMedia: (file: File) => Promise<PayloadResponse>;
}

export const usePayloadAPI = (): UsePayloadAPIReturn => {
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApiCall = useCallback(async <T>(operation: () => Promise<T>): Promise<T> => {
    if (!currentUser) {
      throw new Error('User not authenticated');
    }

    setLoading(true);
    setError(null);
    
    try {
      const result = await operation();
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  const getCurrentUser = useCallback(() =>
    handleApiCall(() => payloadAPI.getCurrentUser(currentUser!))
  , [handleApiCall, currentUser]);

  const createDocument = useCallback((collection: string, data: Record<string, unknown>) =>
    handleApiCall(() => payloadAPI.createDocument(collection, data, currentUser!))
  , [handleApiCall, currentUser]);

  const getDocuments = useCallback((collection: string, query?: Record<string, string>) =>
    handleApiCall(() => payloadAPI.getDocuments(collection, query || {}, currentUser!))
  , [handleApiCall, currentUser]);

  const updateDocument = useCallback((collection: string, id: string, data: Record<string, unknown>) =>
    handleApiCall(() => payloadAPI.updateDocument(collection, id, data, currentUser!))
  , [handleApiCall, currentUser]);

  const deleteDocument = useCallback((collection: string, id: string) =>
    handleApiCall(() => payloadAPI.deleteDocument(collection, id, currentUser!))
  , [handleApiCall, currentUser]);

  const uploadMedia = useCallback((file: File) =>
    handleApiCall(() => payloadAPI.uploadMedia(file, currentUser!))
  , [handleApiCall, currentUser]);

  return {
    user: currentUser,
    loading,
    error,
    // API methods
    getCurrentUser,
    createDocument,
    getDocuments,
    updateDocument,
    deleteDocument,
    uploadMedia,
  };
};