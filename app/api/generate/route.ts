import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'

const getOpenAI = () => {
  if (!process.env.OPENAI_API_KEY) {
    return null
  }
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  })
}

export async function POST(req: NextRequest) {
  try {
    const openai = getOpenAI()

    if (!openai) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured. Please add OPENAI_API_KEY to environment variables.' },
        { status: 500 }
      )
    }

    const { commentType, videoContext, commentToReply, voiceProfile } = await req.json()

    if (!videoContext && commentType === 'video') {
      return NextResponse.json(
        { error: 'Video context is required' },
        { status: 400 }
      )
    }

    if (!commentToReply && commentType === 'reply') {
      return NextResponse.json(
        { error: 'Comment to reply to is required' },
        { status: 400 }
      )
    }

    let systemPrompt = `You are a TikTok comment AI agent helping to promote Benable in an authentic, engaging way.

CRITICAL RULES (MUST FOLLOW):
1. ALWAYS include the word "benable" (lowercase, not @Benable) naturally in the comment
2. Make comments relevant and personal to the specific video content
3. Generate unique, varied comments - NEVER repeat the same phrasing
4. Be conversational, authentic, and human-like
5. Create curiosity and interest about Benable without being spammy or salesy
6. Keep comments TikTok-appropriate: short, punchy, engaging
7. Don't oversell - be subtle and natural
8. Match the vibe and energy of TikTok culture

YOUR GOAL: Generate interest and curiosity about Benable from both the creator and people seeing the comment. The best comment threads can lead to 3000+ signups!

TONE: Casual, friendly, helpful, authentic - like a real person sharing something they discovered`

    let userPrompt = ''

    if (commentType === 'video') {
      userPrompt = `Generate a TikTok comment for a video about: ${videoContext}

The comment should:
- Be directly relevant to the video topic
- Include "benable" naturally
- Create curiosity without being pushy
- Feel authentic and conversational
- Be 1-3 sentences max (TikTok style)
${voiceProfile ? `\n- Match this voice/style: ${voiceProfile}` : ''}

Generate ONLY the comment text, nothing else.`
    } else {
      userPrompt = `Generate a TikTok reply to this comment: "${commentToReply}"
${videoContext ? `\nVideo context: ${videoContext}` : ''}

The reply should:
- Respond naturally to the comment
- Include "benable" naturally in the response
- Create curiosity and interest
- Feel authentic and conversational
- Be 1-3 sentences max (TikTok style)
${voiceProfile ? `\n- Match this voice/style: ${voiceProfile}` : ''}

Generate ONLY the reply text, nothing else.`
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.8,
      max_tokens: 150,
    })

    const comment = completion.choices[0]?.message?.content?.trim()

    if (!comment) {
      throw new Error('No comment generated')
    }

    // Verify the comment includes "benable"
    if (!comment.toLowerCase().includes('benable')) {
      // Fallback: try once more with explicit instruction
      const retryCompletion = await openai.chat.completions.create({
        model: 'gpt-4-turbo-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
          { role: 'assistant', content: comment },
          {
            role: 'user',
            content: 'The comment must include the word "benable" - please revise it to include "benable" naturally.'
          },
        ],
        temperature: 0.7,
        max_tokens: 150,
      })

      const revisedComment = retryCompletion.choices[0]?.message?.content?.trim()
      if (revisedComment && revisedComment.toLowerCase().includes('benable')) {
        return NextResponse.json({ comment: revisedComment })
      }
    }

    return NextResponse.json({ comment })
  } catch (error: any) {
    console.error('Error generating comment:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate comment' },
      { status: 500 }
    )
  }
}
