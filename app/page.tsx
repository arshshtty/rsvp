import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border/40 backdrop-blur-sm sticky top-0 bg-background/80 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-xl font-bold">RSVP</div>
          <Link href="/create">
            <Button variant="outline" size="sm">Create Event</Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 pt-20 pb-24 md:pt-32 md:pb-32 relative overflow-hidden">
        {/* Background gradient accent */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -z-10" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 rounded-full blur-3xl -z-10" />

        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-block mb-4 px-4 py-1.5 bg-primary/10 text-primary rounded-full text-sm font-medium">
            No signup required • 100% free
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-[1.1] tracking-tight">
            Event RSVPs made
            <span className="text-primary"> simple</span>
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-10 max-w-2xl mx-auto leading-relaxed">
            Create stunning event pages, collect RSVPs, and manage your guest list—all in one place.
          </p>
          <div className="flex gap-4 justify-center flex-wrap">
            <Link href="/create">
              <Button size="lg" className="text-lg px-8 h-12 shadow-lg shadow-primary/20">
                Create Your Event →
              </Button>
            </Link>
          </div>

          {/* Stats or trust indicators */}
          <div className="mt-16 flex gap-8 justify-center text-sm text-muted-foreground flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <span>No credit card</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <span>Ready in 2 minutes</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-primary rounded-full" />
              <span>Unlimited guests</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="px-4 py-20 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to manage RSVPs</h2>
            <p className="text-lg text-muted-foreground">Powerful features, zero complexity</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">⚡</span>
                </div>
                <CardTitle className="text-xl">No Login Required</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Create events instantly. Get a unique management link sent to your email.
                  No passwords, no accounts.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">❓</span>
                </div>
                <CardTitle className="text-xl">Custom Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Ask anything: dietary requirements, song requests, t-shirt sizes.
                  Make each event unique.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">👥</span>
                </div>
                <CardTitle className="text-xl">Guest Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Set limits, allow plus-ones, collect emails and phone numbers.
                  Full control over your guest list.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">🎨</span>
                </div>
                <CardTitle className="text-xl">Rich Event Pages</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Add banner images, format descriptions with rich text, and showcase
                  all the important details.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">📧</span>
                </div>
                <CardTitle className="text-xl">Email Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Guests get confirmation emails. Update your event and everyone
                  gets notified automatically.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="w-10 h-10 bg-secondary/10 rounded-lg flex items-center justify-center mb-3">
                  <span className="text-xl">✏️</span>
                </div>
                <CardTitle className="text-xl">Edit Anytime</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground leading-relaxed">
                  Both organizers and guests can update their information using
                  unique edit links.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="px-4 py-20 md:py-24 bg-gradient-to-b from-background to-muted/20">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How it works</h2>
            <p className="text-lg text-muted-foreground">Three simple steps to your perfect event</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-primary text-primary-foreground rounded-2xl flex items-center justify-center font-bold text-2xl mb-6 shadow-lg shadow-primary/20">
                  1
                </div>
                <h3 className="text-xl font-semibold mb-3">Create your event</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Fill in the details, add a banner image, and customize with your own questions.
                </p>
              </div>
              {/* Connector line for desktop */}
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-border" />
            </div>

            <div className="relative">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-accent text-accent-foreground rounded-2xl flex items-center justify-center font-bold text-2xl mb-6 shadow-lg shadow-accent/20">
                  2
                </div>
                <h3 className="text-xl font-semibold mb-3">Share the link</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Get a unique URL and share it with your guests via email, text, or social media.
                </p>
              </div>
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-0.5 bg-border" />
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 bg-secondary text-secondary-foreground rounded-2xl flex items-center justify-center font-bold text-2xl mb-6 shadow-lg shadow-secondary/20">
                3
              </div>
              <h3 className="text-xl font-semibold mb-3">Track responses</h3>
              <p className="text-muted-foreground leading-relaxed">
                Watch RSVPs roll in real-time. See who's coming and manage your guest list.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-accent/5 to-secondary/10 -z-10" />
        <div className="max-w-3xl mx-auto text-center relative">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">Ready to get started?</h2>
          <p className="text-xl text-muted-foreground mb-10 leading-relaxed">
            Join organizers using our platform to create amazing events.<br />
            Start for free—no credit card required.
          </p>
          <Link href="/create">
            <Button size="lg" className="text-lg px-10 h-14 shadow-xl shadow-primary/30">
              Create Your First Event →
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-4 py-12 border-t bg-muted/20">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-xl font-bold">RSVP</div>
            <div className="text-muted-foreground text-sm text-center">
              Simple event RSVP management • No signup required • 100% free
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
