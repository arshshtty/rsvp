import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendGuestEventUpdateEmail } from '@/lib/email';
import { generateUniqueSlug } from '@/lib/slug';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Try finding by ID first (UUID format check could be here, but findUnique returns null if not found)
    let event = await db.event.findUnique({
      where: { id: params.id },
      include: {
        customQuestions: {
          orderBy: { order: 'asc' },
        },
      },
    });

    // If not found by ID, try finding by slug
    if (!event) {
      event = await db.event.findUnique({
        where: { slug: params.id },
        include: {
          customQuestions: {
            orderBy: { order: 'asc' },
          },
        },
      });
    }

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error('Error fetching event:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { token, ...updateData } = body;

    // Verify edit token
    const event = await db.event.findUnique({
      where: { id: params.id },
    });

    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    if (event.editToken !== token) {
      return NextResponse.json({ error: 'Invalid edit token' }, { status: 403 });
    }

    // Handle slug update if provided
    let slug = event.slug;
    if (updateData.slug && updateData.slug !== event.slug) {
      slug = await generateUniqueSlug(updateData.title || event.title, updateData.slug);
    } else if (!event.slug && updateData.title) {
      // Backfill slug if missing (should not happen with new logic but safe)
      slug = await generateUniqueSlug(updateData.title);
    }

    // Update event
    const updatedEvent = await db.event.update({
      where: { id: params.id },
      data: {
        title: updateData.title,
        slug,
        description: updateData.description,
        bannerImageUrl: updateData.bannerImageUrl,
        eventDate: updateData.eventDate ? new Date(updateData.eventDate) : undefined,
        eventTime: updateData.eventTime,
        location: updateData.location,
        guestLimit: updateData.guestLimit ? parseInt(updateData.guestLimit) : null,
        collectEmail: updateData.collectEmail,
        emailRequired: updateData.emailRequired,
        collectPhone: updateData.collectPhone,
        phoneRequired: updateData.phoneRequired,
        allowPlusOne: updateData.allowPlusOne,
        collectDietary: updateData.collectDietary,
      },
    });

    // Update custom questions
    if (updateData.customQuestions) {
      // Delete existing questions
      await db.customQuestion.deleteMany({
        where: { eventId: params.id },
      });

      // Create new questions
      await db.customQuestion.createMany({
        data: updateData.customQuestions.map((q: any, index: number) => ({
          eventId: params.id,
          questionText: q.questionText,
          isRequired: q.isRequired || false,
          order: index,
        })),
      });
    }

    // Send notification emails to guests
    if (updateData.notifyGuests) {
      const rsvps = await db.rsvp.findMany({
        where: {
          eventId: params.id,
          guestEmail: { not: null },
        },
      });

      for (const rsvp of rsvps) {
        if (rsvp.guestEmail) {
          try {
            await sendGuestEventUpdateEmail(
              rsvp.guestEmail,
              rsvp.guestName,
              updatedEvent
            );
          } catch (emailError) {
            console.error('Failed to send update email:', emailError);
          }
        }
      }
    }

    return NextResponse.json({ success: true, slug });
  } catch (error) {
    console.error('Error updating event:', error);
    return NextResponse.json(
      { error: 'Failed to update event' },
      { status: 500 }
    );
  }
}
