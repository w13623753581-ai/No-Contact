import { NextResponse } from 'next/server'
import { MILESTONES } from '@/lib/config'

const IMAGE_API_KEY = process.env.IMAGE_API_KEY
const IMAGE_BASE_URL = process.env.IMAGE_BASE_URL || 'https://api.siliconflow.cn/v1'
const IMAGE_MODEL = process.env.IMAGE_MODEL || 'Kwai-Kolors/Kolors'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { type, params } = body

    if (!IMAGE_API_KEY) {
      return NextResponse.json({ error: 'Image API key not configured' }, { status: 500 })
    }

    let prompt = ''

    switch (type) {
      case 'achievement': {
        const { name, days } = params
        const milestone = MILESTONES.find(m => m.name === name) || MILESTONES[0]
        const prompts: Record<string, string> = {
          '7天 - 初见成效': 'A simple medal on white background, gold color, minimalist, celebration elements',
          '30天 - 习惯养成': 'A calendar with checkmark, green success symbol, clean design, white background',
          '100天 - 重获新生': 'A phoenix rising from ashes, golden and red, powerful, inspiring, clean background',
          '365天 - 完全自由': 'An open door to bright light, freedom symbol, white and golden, inspiring'
        }
        prompt = `${prompts[name] || prompts['7天 - 初见成效']}, Chinese style elements, clean`
        break
      }

      case 'motivation': {
        const { days } = params
        prompt = `A beautiful sunrise over mountains, golden light, freedom and hope, clean white background, Chinese landscape style, text: '第${days}天 - 自由'`
        break
      }

      case 'emergency': {
        prompt = 'A bold red warning symbol, urgent and strong, clean design, white background, Chinese style'
        break
      }

      default:
        return NextResponse.json({ error: 'Unknown type' }, { status: 400 })
    }

    const response = await fetch(`${IMAGE_BASE_URL}/images/generations`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${IMAGE_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: IMAGE_MODEL,
        prompt,
        image_size: '1024x1024',
        batch_size: 1,
        num_inference_steps: 20,
        guidance_scale: 7.5
      })
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('SiliconFlow API error:', response.status, errorText)
      throw new Error(`Image API error: ${response.status} - ${errorText}`)
    }

    const result = await response.json()
    const imageUrl = result.images?.[0]?.url || ''
    return NextResponse.json({ imageUrl })
  } catch (error) {
    console.error('Image API error:', error)
    return NextResponse.json({ error: 'Failed to generate image' }, { status: 500 })
  }
}
