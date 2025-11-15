import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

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

    // Get all RSVPs with answers
    const rsvps = await db.rsvp.findMany({
      where: { eventId: params.id },
      include: {
        answers: {
          include: {
            question: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Calculate stats
    const stats = {
      totalRsvps: rsvps.length,
      yesCount: rsvps.filter((r: any) => r.response === 'YES').length,
      noCount: rsvps.filter((r: any) => r.response === 'NO').length,
      maybeCount: rsvps.filter((r: any) => r.response === 'MAYBE').length,
      totalGuests: rsvps.reduce((sum: number, r: any) => {
        if (r.response === 'YES' || r.response === 'MAYBE') {
          return sum + 1 + r.plusOneCount;
        }
        return sum;
      }, 0),
      rsvps: rsvps.map((rsvp: any) => ({
        id: rsvp.id,
        guestName: rsvp.guestName,
        guestEmail: rsvp.guestEmail,
        guestPhone: rsvp.guestPhone,
        response: rsvp.response,
        plusOneCount: rsvp.plusOneCount,
        createdAt: rsvp.createdAt,
        answers: rsvp.answers.map((a: any) => ({
          question: a.question.questionText,
          answer: a.answerText,
        })),
      })),
    };

    return NextResponse.json(stats);
  } catch (error) {
    console.error('Error fetching event stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch event stats' },
      { status: 500 }
    );
  }
}
