import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendOrganizerEventCreatedEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      title,
      description,
      bannerImageUrl,
      eventDate,
      eventTime,
      location,
      guestLimit,
      collectEmail,
      emailRequired,
      collectPhone,
      phoneRequired,
      allowPlusOne,
      customQuestions,
      organizerEmail,
    } = body;

    // Validate required fields
    if (!title || !description || !eventDate || !eventTime || !location) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create event
    const event = await db.event.create({
      data: {
        title,
        description,
        bannerImageUrl,
        eventDate: new Date(eventDate),
        eventTime,
        location,
        guestLimit: guestLimit ? parseInt(guestLimit) : null,
        collectEmail: collectEmail || false,
        emailRequired: emailRequired || false,
        collectPhone: collectPhone || false,
        phoneRequired: phoneRequired || false,
        allowPlusOne: allowPlusOne || false,
        customQuestions: {
          create: customQuestions?.map((q: any, index: number) => ({
            questionText: q.questionText,
            isRequired: q.isRequired || false,
            order: index,
          })) || [],
        },
      },
      include: {
        customQuestions: true,
      },
    });

    // Send email to organizer if email provided
    if (organizerEmail) {
      try {
        await sendOrganizerEventCreatedEmail(organizerEmail, event);
      } catch (emailError) {
        console.error('Failed to send organizer email:', emailError);
        // Don't fail the request if email fails
      }
    }

    return NextResponse.json({
      eventId: event.id,
      editToken: event.editToken,
      publicUrl: `${process.env.NEXT_PUBLIC_APP_URL}/event/${event.id}`,
      editUrl: `${process.env.NEXT_PUBLIC_APP_URL}/event/${event.id}/edit?token=${event.editToken}`,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    );
  }
}
