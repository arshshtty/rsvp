'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { RichTextEditor } from '@/components/rich-text-editor'

export default function CreateEventPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    bannerImageUrl: '',
    eventDate: '',
    eventTime: '',
    location: '',
    guestLimit: '',
    collectEmail: false,
    emailRequired: false,
    collectPhone: false,
    phoneRequired: false,
    allowPlusOne: false,
    collectDietary: false,
    organizerEmail: '',
    slug: '',
  })
  const [customQuestions, setCustomQuestions] = useState<Array<{ questionText: string; isRequired: boolean }>>([])
  const [uploadingImage, setUploadingImage] = useState(false)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadingImage(true)
    try {
      // Get presigned URL
      const urlResponse = await fetch('/api/upload-url', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileType: file.type }),
      })
      const { uploadUrl, fileUrl } = await urlResponse.json()

      // Upload file to S3
      await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      })

      setFormData({ ...formData, bannerImageUrl: fileUrl })
    } catch (error) {
      console.error('Failed to upload image:', error)
      alert('Failed to upload image. Please try again.')
    } finally {
      setUploadingImage(false)
    }
  }

  const addCustomQuestion = () => {
    setCustomQuestions([...customQuestions, { questionText: '', isRequired: false }])
  }

  const updateCustomQuestion = (index: number, field: string, value: any) => {
    const updated = [...customQuestions]
    updated[index] = { ...updated[index], [field]: value }
    setCustomQuestions(updated)
  }

  const removeCustomQuestion = (index: number) => {
    setCustomQuestions(customQuestions.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          customQuestions: customQuestions.filter(q => q.questionText.trim()),
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to create event')
      }

      const { editUrl } = await response.json()
      router.push(editUrl)
    } catch (error) {
      console.error('Error creating event:', error)
      alert('Failed to create event. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-primary hover:underline text-sm mb-4 inline-block">
            ← Back to home
          </Link>
          <h1 className="text-4xl font-bold mb-2">Create RSVP Event</h1>
          <p className="text-muted-foreground">Set up your event and collect RSVPs from your guests</p>
        </div>

        <form onSubmit={handleSubmit}>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
              <CardDescription>Basic information about your event</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Event Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="Summer BBQ Party"
                />
              </div>

              <div>
                <Label htmlFor="slug">Custom Link (optional)</Label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground text-sm">/event/</span>
                  <Input
                    id="slug"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    placeholder="my-event-name"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-1">Leave empty to auto-generate from title</p>
              </div>

              <div>
                <Label htmlFor="description">Event Description *</Label>
                <RichTextEditor
                  content={formData.description}
                  onChange={(content) => setFormData({ ...formData, description: content })}
                  placeholder="Describe your event..."
                />
              </div>

              <div>
                <Label htmlFor="banner">Banner Image (optional)</Label>
                <Input
                  id="banner"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploadingImage}
                />
                {uploadingImage && <p className="text-sm text-muted-foreground mt-1">Uploading...</p>}
                {formData.bannerImageUrl && (
                  <img src={formData.bannerImageUrl} alt="Banner" className="mt-2 max-h-40 rounded-md" />
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="eventDate">Event Date *</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="eventTime">Event Time *</Label>
                  <Input
                    id="eventTime"
                    type="time"
                    value={formData.eventTime}
                    onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                  placeholder="123 Main St, City, State"
                />
              </div>

              <div>
                <Label htmlFor="guestLimit">Guest Limit (optional)</Label>
                <Input
                  id="guestLimit"
                  type="number"
                  min="1"
                  value={formData.guestLimit}
                  onChange={(e) => setFormData({ ...formData, guestLimit: e.target.value })}
                  placeholder="Leave empty for no limit"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Guest Information Collection</CardTitle>
              <CardDescription>Choose what information to collect from guests</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="collectEmail"
                  checked={formData.collectEmail}
                  onCheckedChange={(checked) => setFormData({ ...formData, collectEmail: !!checked, emailRequired: !!checked && formData.emailRequired })}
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
                  onCheckedChange={(checked) => setFormData({ ...formData, collectPhone: !!checked, phoneRequired: !!checked && formData.phoneRequired })}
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

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Custom Questions</CardTitle>
              <CardDescription>Add custom questions for your guests (e.g., dietary requirements)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {customQuestions.map((question, index) => (
                <div key={index} className="flex gap-2 items-start p-4 border rounded-md">
                  <div className="flex-1 space-y-2">
                    <Input
                      value={question.questionText}
                      onChange={(e) => updateCustomQuestion(index, 'questionText', e.target.value)}
                      placeholder="Question text"
                    />
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        checked={question.isRequired}
                        onCheckedChange={(checked) => updateCustomQuestion(index, 'isRequired', !!checked)}
                      />
                      <Label className="cursor-pointer">Required</Label>
                    </div>
                  </div>
                  <Button type="button" variant="destructive" size="sm" onClick={() => removeCustomQuestion(index)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={addCustomQuestion}>
                + Add Question
              </Button>
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Organizer Email</CardTitle>
              <CardDescription>We'll send you the event management link</CardDescription>
            </CardHeader>
            <CardContent>
              <Label htmlFor="organizerEmail">Email Address (optional)</Label>
              <Input
                id="organizerEmail"
                type="email"
                value={formData.organizerEmail}
                onChange={(e) => setFormData({ ...formData, organizerEmail: e.target.value })}
                placeholder="your@email.com"
              />
            </CardContent>
          </Card>

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? 'Creating Event...' : 'Create Event'}
          </Button>
        </form>
      </div>
    </div>
  )
}
