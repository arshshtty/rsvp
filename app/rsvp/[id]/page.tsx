'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { format } from 'date-fns'

export default function RsvpEditPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const rsvpId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [rsvp, setRsvp] = useState<any>(null)
  const [formData, setFormData] = useState({
    response: 'YES',
    plusOneCount: 0,
    answers: [] as Array<{ questionId: string; answerText: string }>,
  })

  useEffect(() => {
    loadRsvp()
  }, [rsvpId, token])

  const loadRsvp = async () => {
    try {
      const response = await fetch(`/api/rsvps/${rsvpId}?token=${token}`)
      if (!response.ok) {
        throw new Error('RSVP not found')
      }
      const data = await response.json()
      setRsvp(data)

      setFormData({
        response: data.response,
        plusOneCount: data.plusOneCount,
        answers: data.event.customQuestions.map((q: any) => {
          const existingAnswer = data.answers.find((a: any) => a.question.id === q.id)
          return {
            questionId: q.id,
            answerText: existingAnswer?.answerText || '',
          }
        }),
      })
    } catch (error) {
      console.error('Error loading RSVP:', error)
      alert('Failed to load RSVP')
    } finally {
      setLoading(false)
    }
  }

  const updateAnswer = (questionId: string, answerText: string) => {
    setFormData((prev) => ({
      ...prev,
      answers: prev.answers.map((a) =>
        a.questionId === questionId ? { ...a, answerText } : a
      ),
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate required custom questions
    for (const question of rsvp.event.customQuestions) {
      const answer = formData.answers.find((a) => a.questionId === question.id)
      if (question.isRequired && (!answer || !answer.answerText.trim())) {
        alert(`Please answer: ${question.questionText}`)
        return
      }
    }

    setSaving(true)
    try {
      const response = await fetch(`/api/rsvps/${rsvpId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          token,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update RSVP')
      }

      alert('Your RSVP has been updated successfully!')
      loadRsvp()
    } catch (error: any) {
      console.error('Error updating RSVP:', error)
      alert(error.message || 'Failed to update RSVP')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!rsvp) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>RSVP not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {rsvp.event.bannerImageUrl && (
          <img
            src={rsvp.event.bannerImageUrl}
            alt={rsvp.event.title}
            className="w-full h-64 object-cover rounded-lg mb-8"
          />
        )}

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{rsvp.event.title}</h1>
          <div className="space-y-2 text-muted-foreground">
            <p className="flex items-center gap-2">
              <span className="font-medium">📅</span>
              {format(new Date(rsvp.event.eventDate), 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="flex items-center gap-2">
              <span className="font-medium">🕐</span>
              {rsvp.event.eventTime}
            </p>
            <p className="flex items-center gap-2">
              <span className="font-medium">📍</span>
              {rsvp.event.location}
            </p>
          </div>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Your RSVP</CardTitle>
            <CardDescription>Submitted by {rsvp.guestName}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              {rsvp.guestEmail && (
                <p>
                  <span className="font-medium">Email:</span> {rsvp.guestEmail}
                </p>
              )}
              {rsvp.guestPhone && (
                <p>
                  <span className="font-medium">Phone:</span> {rsvp.guestPhone}
                </p>
              )}
              <p>
                <span className="font-medium">Submitted:</span>{' '}
                {format(new Date(rsvp.createdAt), 'MMMM d, yyyy h:mm a')}
              </p>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Update Your Response</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label className="mb-3 block">Will you attend? *</Label>
                <RadioGroup
                  value={formData.response}
                  onValueChange={(value) => setFormData({ ...formData, response: value })}
                >
                  <RadioGroupItem value="YES" id="yes">
                    Yes, I'll be there
                  </RadioGroupItem>
                  <RadioGroupItem value="MAYBE" id="maybe">
                    Maybe
                  </RadioGroupItem>
                  <RadioGroupItem value="NO" id="no">
                    No, I can't make it
                  </RadioGroupItem>
                </RadioGroup>
              </div>

              {rsvp.event.allowPlusOne && (formData.response === 'YES' || formData.response === 'MAYBE') && (
                <div>
                  <Label htmlFor="plusOne">How many guests are you bringing?</Label>
                  <Select
                    id="plusOne"
                    value={formData.plusOneCount.toString()}
                    onChange={(e) => setFormData({ ...formData, plusOneCount: parseInt(e.target.value) })}
                  >
                    <option value="0">Just me</option>
                    <option value="1">+1 guest</option>
                    <option value="2">+2 guests</option>
                    <option value="3">+3 guests</option>
                    <option value="4">+4 guests</option>
                  </Select>
                </div>
              )}

              {rsvp.event.customQuestions.map((question: any) => (
                <div key={question.id}>
                  <Label htmlFor={question.id}>
                    {question.questionText} {question.isRequired && '*'}
                  </Label>
                  <Textarea
                    id={question.id}
                    value={formData.answers.find((a) => a.questionId === question.id)?.answerText || ''}
                    onChange={(e) => updateAnswer(question.id, e.target.value)}
                    required={question.isRequired}
                    placeholder="Your answer"
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={saving}>
            {saving ? 'Saving...' : 'Update RSVP'}
          </Button>
        </form>
      </div>
    </div>
  )
}
