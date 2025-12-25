import { db } from '@/lib/db'

export async function generateUniqueSlug(title: string, requestedSlug?: string): Promise<string> {
  let baseSlug = requestedSlug
    ? slugify(requestedSlug)
    : slugify(title)

  if (!baseSlug) {
    baseSlug = 'event'
  }

  let slug = baseSlug
  let counter = 1

  while (true) {
    const existing = await db.event.findUnique({
      where: { slug },
    })

    if (!existing) {
      return slug
    }

    slug = `${baseSlug}-${counter}`
    counter++
  }
}

function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-')   // Replace multiple - with single -
    .replace(/^-+/, '')       // Trim - from start of text
    .replace(/-+$/, '')       // Trim - from end of text
}
