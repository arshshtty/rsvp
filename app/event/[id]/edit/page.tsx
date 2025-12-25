'use client'

import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { RichTextEditor } from '@/components/rich-text-editor'
import { QRCode } from '@/components/ui/qr-code'
import { format } from 'date-fns'

export default function EventEditPage() {
  const params = useParams()
  const searchParams = useSearchParams()
  const token = searchParams.get('token')
  const eventId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState<'stats' | 'edit'>('stats')
  const [event, setEvent] = useState<any>(null)
  const [stats, setStats] = useState<any>(null)
  const [formData, setFormData] = useState<any>({})
  const [customQuestions, setCustomQuestions] = useState<any[]>([])
  const [uploadingImage, setUploadingImage] = useState(false)

  // Use slug if available for the public URL, otherwise ID
  const publicUrl = event?.slug
    ? `${window.location.origin}/event/${event.slug}`
    : `${window.location.origin}/event/${eventId}`

  useEffect(() => {
    loadEventData()
  }, [eventId, token])

  const loadEventData = async () => {
    try {
      const [eventRes, statsRes] = await Promise.all([
        fetch(`/api/events/${eventId}`),
        fetch(`/api/events/${eventId}/stats?token=${token}`),
      ])

      if (!eventRes.ok || !statsRes.ok) {
        throw new Error('Failed to load event data')
      }

      const eventData = await eventRes.json()
      const statsData = await statsRes.json()

      setEvent(eventData)
      setStats(statsData)
      setFormData({
        title: eventData.title,
        description: eventData.description,
        bannerImageUrl: eventData.bannerImageUrl,
        eventDate: format(new Date(eventData.eventDate), 'yyyy-MM-dd'),
        eventTime: eventData.eventTime,
        location: eventData.location,
        guestLimit: eventData.guestLimit || '',
        collectEmail: eventData.collectEmail,
        emailRequired: eventData.emailRequired,
        collectPhone: eventData.collectPhone,
        phoneRequired: eventData.phoneRequired,
        allowPlusOne: eventData.allowPlusOne,
        collectDietary: eventData.collectDietary,
        slug: eventData.slug || '',
      })
      setCustomQuestions(eventData.customQuestions || [])
    } catch (error) {
      console.error('Error loading event:', error)
      alert('Failed to load event data')
    } finally {
      setLoading(false)
    }
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    try {
      const urlResponse = await fetch('/api/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileType: file.type }),
      })
      const { uploadUrl, fileUrl } = await urlResponse.json()

      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      })

      setFormData({ ...formData, bannerImageUrl: fileUrl })
    } catch (error) {
      console.error('Failed to upload image:', error)
      alert('Failed to upload image')
    } finally {
      setUploadingImage(false)
    }
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          token,
          customQuestions,
          notifyGuests: true,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to update event')
      }

      alert('Event updated successfully! Guests have been notified.')
      loadEventData()
      setActiveTab('stats')
    } catch (error) {
      console.error('Error updating event:', error)
      alert('Failed to update event')
    } finally {
      setSaving(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    alert('Copied to clipboard!')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p>Loading...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">{event.title}</h1>
          <p className="text-muted-foreground">Manage your event and view RSVPs</p>
        </div>

        <div className="mb-6 flex gap-2 border-b">
          <button
            className={`px-4 py-2 font-medium ${activeTab === 'stats' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('stats')}
          >
            Dashboard & RSVPs
          </button>
          <button
            className={`px-4 py-2 font-medium ${activeTab === 'edit' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}
            onClick={() => setActiveTab('edit')}
          >
            Edit Event
          </button>
        </div>

        {activeTab === 'stats' && stats && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Share Event</CardTitle>
                  <CardDescription>Share this link with your guests</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2 mb-4">
                    <Input value={publicUrl} readOnly />
                    <Button onClick={() => copyToClipboard(publicUrl)}>Copy</Button>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    This is the public link for your guests to RSVP.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>QR Code</CardTitle>
                  <CardDescription>Download or print this code</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-center">
                  <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <QRCode value={publicUrl} />
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{stats.yesCount}</CardTitle>
                  <CardDescription>Yes</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{stats.noCount}</CardTitle>
                  <CardDescription>No</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{stats.maybeCount}</CardTitle>
                  <CardDescription>Maybe</CardDescription>
                </CardHeader>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="text-2xl">{stats.totalGuests}</CardTitle>
                  <CardDescription>
                    Total Guests
                    {event.guestLimit && ` / ${event.guestLimit}`}
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>All RSVPs ({stats.totalRsvps})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats.rsvps.map((rsvp: any) => (
                    <div key={rsvp.id} className="border-b pb-4 last:border-0">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold">{rsvp.guestName}</p>
                          {rsvp.guestEmail && <p className="text-sm text-muted-foreground">{rsvp.guestEmail}</p>}
                          {rsvp.guestPhone && <p className="text-sm text-muted-foreground">{rsvp.guestPhone}</p>}
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                          rsvp.response === 'YES' ? 'bg-primary/10 text-primary' :
                          rsvp.response === 'NO' ? 'bg-destructive/10 text-destructive' :
                          'bg-secondary/10 text-secondary'
                        }`}>
                          {rsvp.response}
                        </span>
                      </div>
                      {rsvp.plusOneCount > 0 && (
                        <p className="text-sm text-muted-foreground">Plus {rsvp.plusOneCount}</p>
                      )}
                      {rsvp.dietaryRequirements && (
                        <p className="text-sm mt-1 text-amber-600">
                          <span className="font-medium">Dietary:</span> {rsvp.dietaryRequirements}
                        </p>
                      )}
                      {rsvp.answers.length > 0 && (
                        <div className="mt-2 space-y-1">
                          {rsvp.answers.map((answer: any, idx: number) => (
                            <p key={idx} className="text-sm">
                              <span className="font-medium">{answer.question}:</span> {answer.answer}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  {stats.rsvps.length === 0 && (
                    <p className="text-muted-foreground text-center py-8">No RSVPs yet</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === 'edit' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Event Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Event Title</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="slug">Custom Link</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground text-sm">/event/</span>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="my-event-name"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Event Description</Label>
                  <RichTextEditor
                    content={formData.description}
                    onChange={(content) => setFormData({ ...formData, description: content })}
                  />
                </div>

                <div>
                  <Label htmlFor="banner">Banner Image</Label>
                  <Input
                    id="banner"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    disabled={uploadingImage}
                  />
                  {formData.bannerImageUrl && (
                    <img src={formData.bannerImageUrl} alt="Banner" className="mt-2 max-h-40 rounded-md" />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="eventDate">Event Date</Label>
                    <Input
                      id="eventDate"
                      type="date"
                      value={formData.eventDate}
                      onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="eventTime">Event Time</Label>
                    <Input
                      id="eventTime"
                      type="time"
                      value={formData.eventTime}
                      onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="guestLimit">Guest Limit</Label>
                  <Input
                    id="guestLimit"
                    type="number"
                    value={formData.guestLimit}
                    onChange={(e) => setFormData({ ...formData, guestLimit: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Guest Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="collectEmail"
                    checked={formData.collectEmail}
                    onCheckedChange={(checked) => setFormData({ ...formData, collectEmail: !!checked })}
                  />
                  <Label htmlFor="collectEmail" className="cursor-pointer">Collect email addresses</Label>
                </div>

                {formData.collectEmail && (
                  <div className="ml-6 flex items-center space-x-2">
                    <Checkbox
                      id="emailRequired"
                      checked={formData.emailRequired}
                      onCheckedChange={(checked) => setFormData({ ...formData, emailRequired: !!checked })}
                    />
                    <Label htmlFor="emailRequired" className="cursor-pointer">Email required</Label>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="collectPhone"
                    checked={formData.collectPhone}
                    onCheckedChange={(checked) => setFormData({ ...formData, collectPhone: !!checked })}
                  />
                  <Label htmlFor="collectPhone" className="cursor-pointer">Collect phone numbers</Label>
                </div>

                {formData.collectPhone && (
                  <div className="ml-6 flex items-center space-x-2">
                    <Checkbox
                      id="phoneRequired"
                      checked={formData.phoneRequired}
                      onCheckedChange={(checked) => setFormData({ ...formData, phoneRequired: !!checked })}
                    />
                    <Label htmlFor="phoneRequired" className="cursor-pointer">Phone required</Label>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="allowPlusOne"
                    checked={formData.allowPlusOne}
                    onCheckedChange={(checked) => setFormData({ ...formData, allowPlusOne: !!checked })}
                  />
                  <Label htmlFor="allowPlusOne" className="cursor-pointer">Allow plus-ones</Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="collectDietary"
                    checked={formData.collectDietary}
                    onCheckedChange={(checked) => setFormData({ ...formData, collectDietary: !!checked })}
                  />
                  <Label htmlFor="collectDietary" className="cursor-pointer">Collect dietary requirements</Label>
                </div>
              </CardContent>
            </Card>

            <Button onClick={handleSave} size="lg" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes & Notify Guests'}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
