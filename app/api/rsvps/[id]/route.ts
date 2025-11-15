import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { sendGuestConfirmationEmail } from '@/lib/email';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    const rsvp = await db.rsvp.findUnique({
      where: { id: params.id },
      include: {
        event: {
          include: {
            customQuestions: {
              orderBy: { order: 'asc' },
            },
          },
        },
        answers: {
          include: {
            question: true,
          },
        },
      },
    });

    if (!rsvp) {
      return NextResponse.json({ error: 'RSVP not found' }, { status: 404 });
    }

    if (rsvp.editToken !== token) {
      return NextResponse.json({ error: 'Invalid edit token' }, { status: 403 });
    }

    return NextResponse.json(rsvp);
  } catch (error) {
    console.error('Error fetching RSVP:', error);
    return NextResponse.json(
      { error: 'Failed to fetch RSVP' },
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
    const { token, response, plusOneCount, answers } = body;

    // Verify edit token
    const rsvp = await db.rsvp.findUnique({
      where: { id: params.id },
      include: {
        event: {
          include: {
            rsvps: true,
          },
        },
      },
    });

    if (!rsvp) {
      return NextResponse.json({ error: 'RSVP not found' }, { status: 404 });
    }

    if (rsvp.editToken !== token) {
      return NextResponse.json({ error: 'Invalid edit token' }, { status: 403 });
    }

    // Check if guest limit is reached (excluding current RSVP)
    if (rsvp.event.guestLimit) {
      const currentGuestCount = rsvp.event.rsvps
        .filter((r: any) => r.id !== params.id)
        .reduce((sum: number, r: any) => {
          if (r.response === 'YES' || r.response === 'MAYBE') {
            return sum + 1 + r.plusOneCount;
          }
          return sum;
        }, 0);

      const newGuestCount = response === 'YES' || response === 'MAYBE'
        ? 1 + (plusOneCount || 0)
        : 0;

      if (currentGuestCount + newGuestCount > rsvp.event.guestLimit) {
        return NextResponse.json(
          { error: 'Guest limit reached' },
          { status: 400 }
        );
      }
    }

    // Update RSVP
    const updatedRsvp = await db.rsvp.update({
      where: { id: params.id },
      data: {
        response: response.toUpperCase(),
        plusOneCount: plusOneCount || 0,
      },
    });

    // Update answers
    if (answers) {
      // Delete existing answers
      await db.rsvpAnswer.deleteMany({
        where: { rsvpId: params.id },
      });

      // Create new answers
      await db.rsvpAnswer.createMany({
        data: answers.map((a: any) => ({
          rsvpId: params.id,
          questionId: a.questionId,
          answerText: a.answerText,
        })),
      });
    }

    // Send updated confirmation email if email provided
    if (rsvp.guestEmail) {
      try {
        await sendGuestConfirmationEmail(rsvp.guestEmail, rsvp.event, updatedRsvp);
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating RSVP:', error);
    return NextResponse.json(
      { error: 'Failed to update RSVP' },
      { status: 500 }
    );
  }
}
