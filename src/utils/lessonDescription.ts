/**
 * Display cleanup for seeded lesson descriptions, which credit the video
 * creator like: Watch “<video title>” by <channel> (third-party YouTube
 * embed). The creator credit stays; only the embed phrasing is neutralised.
 */
export function cleanLessonDescription(description: string): string {
  return description
    .replace(/\s*\(third-party YouTube embed\)/gi, '')
    .replace(/\bWatch\s+(?=[“"])/, 'Video: ')
    .trim()
}
