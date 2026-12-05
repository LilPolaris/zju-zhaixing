import { requireAdminUser } from '@/lib/auth';
import { getModerationQueue } from '@/lib/moderation';
import { REVIEW_STATUS_LABELS, SIGNATURE_MODE_LABELS, type ReviewStatus, type SignatureMode } from '@/types/domain';
import { ManuscriptActions } from './ManuscriptActions';

export const dynamic = 'force-dynamic';

const messages: Record<string, string> = {
  PUBLISHED: '稿件已发布',
  RETURNED: '稿件已退回',
  INVALID_FIELDS: '请检查审核表单的填写内容',
  MANUSCRIPT_NOT_FOUND: '未找到可访问的稿件',
  STALE_MANUSCRIPT: '稿件状态或修订次数已变更',
  PUBLICATION_EVIDENCE_REQUIRED: '请补齐网站发布授权，并完成适用附件的水印核查',
  INVALID_MANUSCRIPT_CONTENT: '稿件内容或附件入口待修订',
  RETRY: '审核提交冲突，请刷新后重试',
};

export default async function AdminPage({ searchParams }: {
  searchParams: Promise<{ result?: string | string[] }>;
}) {
  await requireAdminUser();
  const [items, { result }] = await Promise.all([getModerationQueue(), searchParams]);
  const message = typeof result === 'string' && Object.hasOwn(messages, result) ? messages[result] : null;

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-[22px] font-bold">待审核与待发布（{items.length}）</h1>
      {message && <p role="status">{message}</p>}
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
