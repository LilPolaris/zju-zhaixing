import { requireAdminUser } from '@/lib/auth';
import { getModerationQueue } from '@/lib/moderation';
import { REVIEW_STATUS_LABELS, SIGNATURE_MODE_LABELS, type ReviewStatus, type SignatureMode } from '@/types/domain';
import { ManuscriptActions } from './ManuscriptActions';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await requireAdminUser();
  const items = await getModerationQueue();

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-[22px] font-bold">待审核与待发布（{items.length}）</h1>
      {items.length === 0 && <p>当前没有待处理的稿件。</p>}
      {items.map((item) => {
        const code = item.manuscriptCode;
        if (!code) return null;
        return (
          <section key={item.id} className="space-y-3 rounded-xl border border-slate-200 p-5 text-sm">
            <h2 className="font-semibold">{code} · {item.title}</h2>
            <p>{item.course.code} {item.course.name} · {REVIEW_STATUS_LABELS[item.status as ReviewStatus]} · 修订 {item.revisionCount} 次</p>
            <p>署名 {SIGNATURE_MODE_LABELS[item.signatureMode as SignatureMode]} {item.displayAuthor} · 学号 {item.internalStudentId ?? '未登记'} · 联系方式 {item.internalContact ?? '未登记'}</p>
            {item.kind === 'REVIEW' && (
              <>
                {item.sourceText && <p>出处 {item.sourceHref ? <a className="underline" href={item.sourceHref}>{item.sourceText}</a> : item.sourceText}</p>}
                {item.sourceAttributionNote && <p>{item.sourceAttributionNote}</p>}
                {item.contentMarkdown && <p className="whitespace-pre-wrap">{item.contentMarkdown}</p>}
                {item.recommendedResources && <p className="whitespace-pre-wrap">{item.recommendedResources}</p>}
                {item.externalAccessNote && <p>{item.externalAccessNote}</p>}
                {item.internalNote && <p>给编委的备注 {item.internalNote}</p>}
              </>
            )}
            {item.kind === 'RESOURCE' && item.accessNote && <p>{item.accessNote}</p>}
            {item.documentFileName && <p>附件 {item.documentFileName}</p>}
            {item.fileUrl?.startsWith('/') ? <p>模拟附件 {item.fileUrl}</p> : item.fileUrl && <a className="block break-all underline" href={item.fileUrl}>{item.fileUrl}</a>}
            {item.externalUrl && <a className="block break-all underline" href={item.externalUrl}>{item.externalUrl}</a>}
            <p>手册授权 {item.handbookAuthorization ?? '未记录'}</p>
            <p>网站发布授权 {item.websiteAuthorization ?? '未记录'}</p>
            <ManuscriptActions
              key={item.revisionCount}
              kind={item.kind}
              manuscriptCode={code}
              revisionCount={item.revisionCount}
              websiteAuthorization={item.websiteAuthorization}
              requiresWatermarkCheck={item.requiresWatermarkCheck}
              watermarkChecked={item.watermarkChecked}
            />
          </section>
        );
      })}
    </div>
  );
}
