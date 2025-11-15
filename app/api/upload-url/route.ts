import { NextRequest, NextResponse } from 'next/server';
import { getUploadUrl } from '@/lib/s3';

export async function POST(request: NextRequest) {
  try {
    const { fileType } = await request.json();

    if (!fileType) {
      return NextResponse.json({ error: 'File type is required' }, { status: 400 });
    }

    const { uploadUrl, fileUrl, key } = await getUploadUrl(fileType);

    return NextResponse.json({ uploadUrl, fileUrl, key });
  } catch (error) {
    console.error('Error generating upload URL:', error);
    return NextResponse.json({ error: 'Failed to generate upload URL' }, { status: 500 });
  }
}
