import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: 'NoContact Guardian API is running',
    endpoints: {
      data: '/api/data',
      llm: '/api/llm',
      tts: '/api/tts',
      image: '/api/image',
      cron: '/api/cron'
    }
  })
}
