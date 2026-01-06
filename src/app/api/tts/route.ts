import { NextResponse } from 'next/server'

const TTS_API_KEY = process.env.TTS_API_KEY
const TTS_BASE_URL = process.env.TTS_BASE_URL || 'https://dashscope.aliyuncs.com/api/v1'
const TTS_MODEL = process.env.TTS_MODEL || 'qwen3-tts-flash'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { text } = body

    if (!TTS_API_KEY || !text) {
      return NextResponse.json({ error: 'Missing text or API key' }, { status: 400 })
    }

    console.log('[TTS] Calling Qwen3-TTS API')
    console.log('[TTS] Base URL:', TTS_BASE_URL)
    console.log('[TTS] Model:', TTS_MODEL)
    console.log('[TTS] Text length:', text.length)

    const response = await fetch(`${TTS_BASE_URL}/services/aigc/multimodal-generation/generation`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${TTS_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: TTS_MODEL,
        input: {
          text: text,
          voice: 'Cherry',
          language_type: 'Chinese'
        },
        parameters: {
          format: 'mp3',
          sample_rate: 22050
        }
      })
    })

    console.log('[TTS] Response status:', response.status)
    console.log('[TTS] Content-Type:', response.headers.get('content-type'))

    const contentType = response.headers.get('content-type') || ''

    if (contentType.includes('application/json')) {
      const responseData = await response.json()
      
      if (!response.ok) {
        console.error('[TTS] API error:', JSON.stringify(responseData, null, 2))
        return NextResponse.json({ error: responseData.message || 'TTS API error' }, { status: response.status })
      }

      if (!responseData.output || !responseData.output.audio || !responseData.output.audio.url) {
        console.error('[TTS] No audio URL in response:', JSON.stringify(responseData, null, 2))
        return NextResponse.json({ error: 'No audio URL in response' }, { status: 500 })
      }

      const audioUrl = responseData.output.audio.url
      console.log('[TTS] Got audio URL:', audioUrl.substring(0, 80) + '...')

      console.log('[TTS] Downloading audio...')
      const audioResponse = await fetch(audioUrl)
      const audioBuffer = await audioResponse.arrayBuffer()
      console.log('[TTS] Audio downloaded:', audioBuffer.byteLength, 'bytes')

      const audioBase64 = Buffer.from(audioBuffer).toString('base64')
      const dataUrl = `data:audio/wav;base64,${audioBase64}`

      console.log('[TTS] Success! Data URL length:', dataUrl.length)

      return NextResponse.json({ audioUrl: dataUrl })
    } else {
      const text = await response.text()
      console.error('[TTS] Non-JSON response:', text.substring(0, 500))
      throw new Error(`Unexpected response type: ${contentType}`)
    }
  } catch (error) {
    console.error('[TTS] Error:', error)
    return NextResponse.json({ error: 'Failed to generate speech' }, { status: 500 })
  }
}
