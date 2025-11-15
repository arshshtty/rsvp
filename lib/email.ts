import { Resend } from 'resend';
import { format } from 'date-fns';

const resend = new Resend(process.env.RESEND_API_KEY);

interface Event {
  id: string;
  editToken: string;
  title: string;
  eventDate: Date;
  eventTime: string;
  location: string;
}

interface Rsvp {
  id: string;
  editToken: string;
  guestName: string;
  response: string;
}

export async function sendOrganizerEventCreatedEmail(
  organizerEmail: string,
  event: Event
) {
  const editUrl = `${process.env.NEXT_PUBLIC_APP_URL}/event/${event.id}/edit?token=${event.editToken}`;
  const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL}/event/${event.id}`;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: organizerEmail,
    subject: `Your RSVP event "${event.title}" has been created`,
    html: `
      <h2>Event Created Successfully</h2>
      <p>Your event "${event.title}" has been created.</p>
      <p><strong>Event Details:</strong></p>
      <ul>
        <li>Date: ${format(new Date(event.eventDate), 'MMMM d, yyyy')}</li>
        <li>Time: ${event.eventTime}</li>
        <li>Location: ${event.location}</li>
      </ul>
      <p><strong>Manage your event:</strong><br/>
      <a href="${editUrl}">${editUrl}</a></p>
      <p><strong>Share this link with guests:</strong><br/>
      <a href="${publicUrl}">${publicUrl}</a></p>
      <p>Keep the management link safe - anyone with this link can edit your event.</p>
    `,
  });
}

export async function sendGuestConfirmationEmail(
  guestEmail: string,
  event: Event,
  rsvp: Rsvp
) {
  const editUrl = `${process.env.NEXT_PUBLIC_APP_URL}/rsvp/${rsvp.id}?token=${rsvp.editToken}`;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: guestEmail,
    subject: `RSVP Confirmation: ${event.title}`,
    html: `
      <h2>Thank you for your RSVP!</h2>
      <p>Hi ${rsvp.guestName},</p>
      <p>Your RSVP response has been recorded: <strong>${rsvp.response}</strong></p>
      <p><strong>Event Details:</strong></p>
      <ul>
        <li>Event: ${event.title}</li>
        <li>Date: ${format(new Date(event.eventDate), 'MMMM d, yyyy')}</li>
        <li>Time: ${event.eventTime}</li>
        <li>Location: ${event.location}</li>
      </ul>
      <p>Need to change your response?<br/>
      <a href="${editUrl}">Edit your RSVP</a></p>
    `,
  });
}

export async function sendGuestEventUpdateEmail(
  guestEmail: string,
  guestName: string,
  event: Event
) {
  const publicUrl = `${process.env.NEXT_PUBLIC_APP_URL}/event/${event.id}`;

  await resend.emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to: guestEmail,
    subject: `Event Update: ${event.title}`,
    html: `
      <h2>Event Update</h2>
      <p>Hi ${guestName},</p>
      <p>The event "${event.title}" has been updated.</p>
      <p><strong>Updated Event Details:</strong></p>
      <ul>
        <li>Date: ${format(new Date(event.eventDate), 'MMMM d, yyyy')}</li>
        <li>Time: ${event.eventTime}</li>
        <li>Location: ${event.location}</li>
      </ul>
      <p><a href="${publicUrl}">View full event details</a></p>
    `,
  });
}
