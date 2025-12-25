'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { format } from 'date-fns'

export default function EventRsvpPage() {
  const params = useParams()
  const router = useRouter()
  const eventId = params.id as string

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [event, setEvent] = useState<any>(null)
  const [limitReached, setLimitReached] = useState(false)
  const [formData, setFormData] = useState({
    guestName: '',
    guestEmail: '',
    guestPhone: '',
    response: 'YES',
    plusOneCount: 0,
    dietaryRequirements: '',
    answers: [] as Array<{ questionId: string; answerText: string }>,
  })

  useEffect(() => {
    loadEvent()
  }, [eventId])

  const loadEvent = async () => {
    try {
      const response = await fetch(`/api/events/${eventId}`)
      if (!response.ok) {
        throw new Error('Event not found')
      }
      const data = await response.json()
      setEvent(data)

      // Check if limit is reached
      if (data.guestLimit) {
        const statsResponse = await fetch(`/api/events/${eventId}/stats?token=${data.editToken}`)
        if (statsResponse.ok) {
          const stats = await statsResponse.json()
          setLimitReached(stats.totalGuests >= data.guestLimit)
        }
      }

      // Initialize answers
      setFormData((prev) => ({
        ...prev,
        answers: data.customQuestions.map((q: any) => ({
          questionId: q.id,
          answerText: '',
        })),
      }))
    } catch (error) {
      console.error('Error loading event:', error)
      alert('Failed to load event')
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

    // Validation
    if (event.emailRequired && !formData.guestEmail) {
      alert('Email is required for this event')
      return
    }

    if (event.phoneRequired && !formData.guestPhone) {
      alert('Phone number is required for this event')
      return
    }

    // Validate required custom questions
    for (const question of event.customQuestions) {
      const answer = formData.answers.find((a) => a.questionId === question.id)
      if (question.isRequired && (!answer || !answer.answerText.trim())) {
        alert(`Please answer: ${question.questionText}`)
        return
      }
    }

    setSubmitting(true)
    try {
      // If we are on a slug URL, we need to send the actual event ID, not the slug
      const response = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          eventId: event.id, // Use the ID from the loaded event object
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to submit RSVP')
      }

      const { editUrl } = await response.json()

      alert('Thank you for your RSVP! You can edit your response using the link provided.')
      router.push(editUrl)
    } catch (error: any) {
      console.error('Error submitting RSVP:', error)
      alert(error.message || 'Failed to submit RSVP')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Event not found</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {event.bannerImageUrl && (
          <img
            src={event.bannerImageUrl}
            alt={event.title}
            className="w-full h-64 object-cover rounded-lg mb-8"
          />
        )}

        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{event.title}</h1>
          <div className="space-y-2 text-muted-foreground">
            <p className="flex items-center gap-2">
              <span className="font-medium">📅</span>
              {format(new Date(event.eventDate), 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="flex items-center gap-2">
              <span className="font-medium">🕐</span>
              {event.eventTime}
            </p>
            <p className="flex items-center gap-2">
              <span className="font-medium">📍</span>
              {event.location}
            </p>
          </div>
        </div>

        {event.description && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>About This Event</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: event.description }}
              />
            </CardContent>
          </Card>
        )}

        {limitReached ? (
          <Card>
            <CardContent className="pt-6">
              <p className="text-center text-muted-foreground">
                Sorry, this event has reached its guest limit.
              </p>
            </CardContent>
          </Card>
        ) : (
          <form onSubmit={handleSubmit}>
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>RSVP</CardTitle>
                <CardDescription>Let us know if you can make it</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="guestName">Your Name *</Label>
                  <Input
                    id="guestName"
                    value={formData.guestName}
                    onChange={(e) => setFormData({ ...formData, guestName: e.target.value })}
                    required
                    placeholder="John Doe"
                  />
                </div>

                {event.collectEmail && (
                  <div>
                    <Label htmlFor="guestEmail">
                      Email {event.emailRequired && '*'}
                    </Label>
                    <Input
                      id="guestEmail"
                      type="email"
                      value={formData.guestEmail}
                      onChange={(e) => setFormData({ ...formData, guestEmail: e.target.value })}
                      required={event.emailRequired}
                      placeholder="john@example.com"
                    />
                  </div>
                )}

                {event.collectPhone && (
                  <div>
                    <Label htmlFor="guestPhone">
                      Phone {event.phoneRequired && '*'}
                    </Label>
                    <Input
                      id="guestPhone"
                      type="tel"
                      value={formData.guestPhone}
                      onChange={(e) => setFormData({ ...formData, guestPhone: e.target.value })}
                      required={event.phoneRequired}
                      placeholder="+1 (555) 123-4567"
                    />
                  </div>
                )}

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

                {event.allowPlusOne && (formData.response === 'YES' || formData.response === 'MAYBE') && (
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

                {event.collectDietary && (formData.response === 'YES' || formData.response === 'MAYBE') && (
                  <div>
                    <Label htmlFor="dietaryRequirements">Dietary Requirements</Label>
                    <Textarea
                      id="dietaryRequirements"
                      value={formData.dietaryRequirements}
                      onChange={(e) => setFormData({ ...formData, dietaryRequirements: e.target.value })}
                      placeholder="Vegetarian, gluten-free, allergies, etc."
                    />
                  </div>
                )}

                {event.customQuestions.map((question: any) => (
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

            <Button type="submit" size="lg" className="w-full" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit RSVP'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
