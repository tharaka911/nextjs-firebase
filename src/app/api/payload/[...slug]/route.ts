import { NextRequest, NextResponse } from 'next/server';

const PAYLOAD_API_URL = process.env.PAYLOAD_API_URL || 'http://localhost:3000';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  return handleRequest(request, params, 'GET');
}

export async function POST(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  return handleRequest(request, params, 'POST');
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  return handleRequest(request, params, 'PATCH');
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { slug: string[] } }
) {
  return handleRequest(request, params, 'DELETE');
}

async function handleRequest(
  request: NextRequest,
  params: { slug: string[] },
  method: string
) {
  try {
    const resolvedParams = await params;
    const { slug } = resolvedParams;
    const path = slug.join('/');
    
    // Get the authorization header from the frontend request
    const authHeader = request.headers.get('authorization');
    
    // Build the URL for the Payload API
    const url = new URL(`/api/${path}`, PAYLOAD_API_URL);
    
    // Copy query parameters
    const searchParams = request.nextUrl.searchParams;
    searchParams.forEach((value, key) => {
      url.searchParams.append(key, value);
    });

    // Prepare headers for the backend request
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    // Add authorization header if present
    if (authHeader) {
      headers['Authorization'] = authHeader;
    }

    // Prepare request options
    const requestOptions: RequestInit = {
      method,
      headers,
    };

    // Add body for POST, PATCH requests
    if (method === 'POST' || method === 'PATCH') {
      const contentType = request.headers.get('content-type');
      
      if (contentType?.includes('application/json')) {
        const body = await request.text();
        requestOptions.body = body;
      } else if (contentType?.includes('multipart/form-data')) {
        // For file uploads, we need to handle FormData
        const formData = await request.formData();
        requestOptions.body = formData;
        // Remove content-type header to let fetch set it automatically for FormData
        delete (headers as Record<string, string>)['Content-Type'];
      }
    }

    // Make request to Payload CMS
    const response = await fetch(url.toString(), requestOptions);
    
    // Get response data
    const data = await response.text();
    
    // Return response with appropriate status and headers
    return new NextResponse(data, {
      status: response.status,
      statusText: response.statusText,
      headers: {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
      },
    });

  } catch (error) {
    console.error('Proxy API Error:', error);
    
    return NextResponse.json(
      { 
        error: 'Internal Server Error',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}