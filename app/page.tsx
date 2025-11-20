'use client'

import { useState } from 'react'

export default function Home() {
  const [commentType, setCommentType] = useState<'video' | 'reply'>('video')
  const [videoContext, setVideoContext] = useState('')
  const [commentToReply, setCommentToReply] = useState('')
  const [voiceProfile, setVoiceProfile] = useState('')
  const [generatedComment, setGeneratedComment] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const generateComment = async () => {
    setLoading(true)
    setError('')
    setGeneratedComment('')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          commentType,
          videoContext,
          commentToReply,
          voiceProfile,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate comment')
      }

      setGeneratedComment(data.comment)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedComment)
    alert('Comment copied to clipboard!')
  }

  const regenerate = () => {
    generateComment()
  }

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            TikTok Comment AI Agent
          </h1>
          <p className="text-lg text-gray-600">
            Generate authentic, engaging comments to promote Benable
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Comment Type
            </label>
            <div className="flex gap-4">
              <button
                onClick={() => setCommentType('video')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  commentType === 'video'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Comment on Video
              </button>
              <button
                onClick={() => setCommentType('reply')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition-colors ${
                  commentType === 'reply'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                Reply to Comment
              </button>
            </div>
          </div>

          {commentType === 'video' ? (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Video Context
                <span className="text-gray-500 font-normal ml-2">
                  (Describe what the video is about)
                </span>
              </label>
              <textarea
                value={videoContext}
                onChange={(e) => setVideoContext(e.target.value)}
                placeholder="e.g., A creator asking for tips on how to grow as a micro-influencer and make money online"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          ) : (
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment to Reply To
              </label>
              <textarea
                value={commentToReply}
                onChange={(e) => setCommentToReply(e.target.value)}
                placeholder="Paste the comment you want to reply to..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <label className="block text-sm font-medium text-gray-700 mb-2 mt-4">
                Video Context (Optional)
              </label>
              <textarea
                value={videoContext}
                onChange={(e) => setVideoContext(e.target.value)}
                placeholder="What was the original video about?"
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your Voice Profile
              <span className="text-gray-500 font-normal ml-2">
                (Optional: Describe your commenting style)
              </span>
            </label>
            <textarea
              value={voiceProfile}
              onChange={(e) => setVoiceProfile(e.target.value)}
              placeholder="e.g., I use casual language, sprinkle in emojis occasionally, keep it short and punchy, sometimes use humor"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <button
            onClick={generateComment}
            disabled={loading || (commentType === 'video' ? !videoContext : !commentToReply)}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Generating...' : 'Generate Comment'}
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {generatedComment && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              Generated Comment
            </h2>
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <p className="text-gray-800 whitespace-pre-wrap">{generatedComment}</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-green-700 transition-colors"
              >
                Copy to Clipboard
              </button>
              <button
                onClick={regenerate}
                className="flex-1 bg-gray-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-gray-700 transition-colors"
              >
                Regenerate
              </button>
            </div>
          </div>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Tips for Success:</h3>
          <ul className="space-y-2 text-blue-800 text-sm">
            <li>✓ Must include "benable" in the comment (not @Benable)</li>
            <li>✓ Make it relevant and personal to the video</li>
            <li>✓ Vary your comments - don't copy/paste the same text</li>
            <li>✓ Be authentic and conversational</li>
            <li>✓ Create curiosity without being spammy</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
