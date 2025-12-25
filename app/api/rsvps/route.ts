import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendGuestConfirmationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      eventId,
      guestName,
      guestEmail,
      guestPhone,
      response,
      plusOneCount,
      answers,
      dietaryRequirements,
    } = body;

    // Validate required fields
    if (!eventId || !guestName || !response) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get event to check limits and requirements
    const event = await db.event.findUnique({
      where: { id: eventId },
      include: {
        rsvps: true,
      },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if guest limit is reached
    if (event.guestLimit) {
      const currentGuestCount = event.rsvps.reduce((sum: number, r: any) => {
        if (r.response === 'YES' || r.response === 'MAYBE') {
          return sum + 1 + r.plusOneCount;
        }
        return sum;
      }, 0);

      const newGuestCount = response === 'YES' || response === 'MAYBE'
        ? 1 + (plusOneCount || 0)
        : 0;

      if (currentGuestCount + newGuestCount > event.guestLimit) {
        return NextResponse.json(
          { error: 'Guest limit reached' },
          { status: 400 }
        );
      }
    }

    // Validate email and phone requirements
    if (event.emailRequired && !guestEmail) {
      return NextResponse.json(
        { error: 'Email is required for this event' },
        { status: 400 }
      );
    }

    if (event.phoneRequired && !guestPhone) {
      return NextResponse.json(
        { error: 'Phone number is required for this event' },
        { status: 400 }
      );
    }

    // Create RSVP
    const rsvp = await db.rsvp.create({
      data: {
        eventId,
        guestName,
        guestEmail: guestEmail || null,
        guestPhone: guestPhone || null,
        dietaryRequirements: dietaryRequirements || null,
        response: response.toUpperCase(), // Enum removed, now string, keeping uppercase convention
        plusOneCount: plusOneCount || 0,
        answers: {
          create: answers?.map((a: any) => ({
            questionId: a.questionId,
            answerText: a.answerText,
          })) || [],
        },
      },
    });

    // Send confirmation email if email provided
    if (guestEmail) {
      try {
        await sendGuestConfirmationEmail(guestEmail, event, rsvp);
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      rsvpId: rsvp.id,
      editToken: rsvp.editToken,
      editUrl: `${process.env.NEXT_PUBLIC_APP_URL}/rsvp/${rsvp.id}?token=${rsvp.editToken}`,
    });
  } catch (error) {
    console.error('Error creating RSVP:', error);
    return NextResponse.json(
      { error: 'Failed to create RSVP' },
      { status: 500 }
    );
  }
}
