'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdminUser } from '@/lib/auth';
import { moderateManuscript, moderationInput } from '@/lib/moderation';
import { isManuscriptWriteConflict, ManuscriptError } from '@/lib/submission-api';
import type { ManuscriptKind } from '@/lib/manuscript';

export async function submitModeration(
  kind: ManuscriptKind,
  manuscriptCode: string,
  revisionCount: number,
  action: 'PUBLISH' | 'RETURN',
  form: FormData,
) {
  const reviewer = await requireAdminUser();
  const text = (key: string) => String(form.get(key) ?? '').trim() || undefined;
  const fields = action === 'RETURN' ? { reason: text('reason') } : {
    handbookAuthorization: text('handbookAuthorization'),
    websiteAuthorization: text('websiteAuthorization'),
    watermarkChecked: form.has('watermarkChecked'),
  };
  const data = moderationInput.safeParse({ kind, manuscriptCode, revisionCount, action, ...fields });
  if (!data.success) redirect('/admin?result=INVALID_FIELDS');

  try {
    await moderateManuscript(reviewer, data.data);
  } catch (error) {
    if (error instanceof ManuscriptError) redirect('/admin?result=' + encodeURIComponent(error.code));
    if (isManuscriptWriteConflict(error)) redirect('/admin?result=RETRY');
    throw error;
  }
  revalidatePath('/admin');
  redirect('/admin?result=' + (action === 'PUBLISH' ? 'PUBLISHED' : 'RETURNED'));
}
