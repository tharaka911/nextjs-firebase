'use client'

import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { usePayloadAPI } from '@/hooks/usePayloadAPI';

interface Post {
  id: string;
  title: string;
  content: unknown; // Rich text content from Payload
  excerpt?: string;
  author: {
    id: string;
    email?: string;
    displayName?: string;
  } | string;
  status: 'draft' | 'published' | 'archived';
  featuredImage?: {
    id: string;
    url: string;
    filename: string;
  } | string;
  tags?: Array<{ tag: string }>;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface PayloadResponse {
  docs?: Post[];
  totalDocs?: number;
  page?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export default function Dashboard() {
  const { getDocuments, loading, error } = usePayloadAPI();
  const [posts, setPosts] = useState<Post[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setPostsLoading(true);
        setPostsError(null);
        
        // Get all posts from the backend
        const response = await getDocuments('posts') as PayloadResponse;
        
        if (response && response.docs) {
          setPosts(response.docs);
        } else {
          setPosts([]);
        }
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch posts';
        setPostsError(errorMessage);
        console.error('Failed to fetch posts:', err);
      } finally {
        setPostsLoading(false);
      }
    };

    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run once on mount

  const refreshPosts = async () => {
    try {
      setPostsError(null);
      const response = await getDocuments('posts') as PayloadResponse;
      if (response && response.docs) {
        setPosts(response.docs);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to refresh posts';
      setPostsError(errorMessage);
    }
  };

  if (postsLoading || loading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Posts Dashboard</h2>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded"></div>
                  <div className="h-3 bg-gray-200 rounded w-5/6"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Posts Dashboard</h2>
        <Button onClick={refreshPosts} variant="outline">
          Refresh Posts
        </Button>
      </div>

      {(postsError || error) && (
        <Card className="border-red-200 bg-red-50 dark:bg-red-950/30">
          <CardContent className="pt-6">
            <p className="text-red-600 dark:text-red-400">
              Error: {postsError || error}
            </p>
          </CardContent>
        </Card>
      )}

      {posts.length === 0 && !postsLoading && !postsError && !error ? (
        <Card>
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">
              No posts found. Posts will appear here once they are created in your Payload CMS backend.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Card key={post.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <CardTitle className="line-clamp-1">{post.title}</CardTitle>
                <CardDescription>
                  <div className="flex items-center justify-between text-xs">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      post.status === 'published'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                        : post.status === 'archived'
                        ? 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                    }`}>
                      {post.status}
                    </span>
                    <span className="text-muted-foreground">
                      {post.publishedAt
                        ? new Date(post.publishedAt).toLocaleDateString()
                        : new Date(post.createdAt).toLocaleDateString()
                      }
                    </span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {post.excerpt && (
                  <p className="text-sm text-muted-foreground line-clamp-3">
                    {post.excerpt}
                  </p>
                )}
                
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {post.tags.slice(0, 3).map((tagItem, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 text-xs rounded"
                      >
                        {tagItem.tag}
                      </span>
                    ))}
                    {post.tags.length > 3 && (
                      <span className="text-xs text-muted-foreground">
                        +{post.tags.length - 3} more
                      </span>
                    )}
                  </div>
                )}
                
                <div className="text-xs text-muted-foreground">
                  Author: {typeof post.author === 'object'
                    ? (post.author.displayName || post.author.email || 'Unknown')
                    : 'Unknown'
                  }
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-8 p-4 bg-muted rounded-lg">
        <h3 className="font-semibold mb-2">Dashboard Stats</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Total Posts</p>
            <p className="font-semibold">{posts.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Published</p>
            <p className="font-semibold">
              {posts.filter(post => post.status === 'published').length}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Drafts</p>
            <p className="font-semibold">
              {posts.filter(post => post.status === 'draft').length}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Archived</p>
            <p className="font-semibold">
              {posts.filter(post => post.status === 'archived').length}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Backend</p>
            <p className="font-semibold">Payload CMS</p>
          </div>
        </div>
      </div>
    </div>
  );
}