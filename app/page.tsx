import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="px-4 py-20 md:py-32">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            Create beautiful event RSVPs in minutes
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl">
            No signup required. Create an event, share the link, and track your guests.
            Simple, fast, and free.
          </p>
          <div className="flex gap-4">
            <Link href="/create">
              <Button size="lg" className="text-lg px-8">
                Create Event
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 py-16 bg-muted/30">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">Everything you need</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>No Login Required</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Create events instantly. Get a unique management link sent to your email.
                  No passwords, no accounts.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Custom Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Ask anything: dietary requirements, song requests, t-shirt sizes.
                  Make each event unique.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Guest Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Set limits, allow plus-ones, collect emails and phone numbers.
                  Full control over your guest list.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Rich Event Pages</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Add banner images, format descriptions with rich text, and showcase
                  all the important details.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Email Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Guests get confirmation emails. Update your event and everyone
                  gets notified automatically.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Edit Anytime</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Both organizers and guests can update their information using
                  unique edit links.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold mb-12 text-center">How it works</h2>
          <div className="space-y-8">
            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                1
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Create your event</h3>
                <p className="text-muted-foreground">
                  Fill in the details: title, date, location, and any custom questions.
                  Add a banner image to make it stand out.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                2
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Share the link</h3>
                <p className="text-muted-foreground">
                  Get a unique URL for your event. Share it with your guests via email,
                  social media, or however you like.
                </p>
              </div>
            </div>

            <div className="flex gap-6 items-start">
              <div className="flex-shrink-0 w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg">
                3
              </div>
              <div>
                <h3 className="text-xl font-semibold mb-2">Track responses</h3>
                <p className="text-muted-foreground">
                  Watch RSVPs roll in on your dashboard. See who's coming, who's bringing
                  a plus-one, and all their answers.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 bg-muted/30">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to get started?</h2>
          <p className="text-xl text-muted-foreground mb-8">
            Create your first event in less than 2 minutes
          </p>
          <Link href="/create">
            <Button size="lg" className="text-lg px-8">
              Create Event
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-8 border-t">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p>Simple event RSVP management • No signup required</p>
        </div>
      </footer>
    </div>
  )
}
