import Link from 'next/link';
import { notFound } from 'next/navigation';
import { IconArrowLeft } from '@tabler/icons-react';
import { getTeacherCourses } from '@/lib/queries';

export const dynamic = 'force-dynamic';

/**
 * 业务红线：以课程为唯一主体，严禁设置教师个人评分或教师评论区
 */
export default async function TeacherCoursesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getTeacherCourses(id);
  if (!data) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-[#424D5C] transition-colors hover:bg-[#F7F9FB] hover:text-[#003F88]"
        >
          <IconArrowLeft size={14} />
          <span>返回全部课程</span>
        </Link>
      </div>

      <div className="border-b border-[#E8ECF1] pb-4">
        <h1 className="font-serif text-[22px] font-bold text-[#16202C]">
          {data.teacher.name} · 开设课程汇总
        </h1>
        <p className="mt-1 text-[13px] text-[#647080]">
          {data.teacher.departmentName ?? '浙江大学'} · 仅汇总关联课程，不设教师个人评分；下方推荐度为课程整体评分。
        </p>
      </div>

      {data.courses.length > 0 ? (
        <div className="grid gap-3.5 md:grid-cols-2 lg:grid-cols-3">
          {data.courses.map((course) => (
            <Link
              key={course.code}
              href={`/courses/${encodeURIComponent(course.code)}`}
              className="rounded-xl border border-[#E8ECF1] bg-white p-4 transition-colors hover:border-[#0B5CAD]"
            >
              <div className="flex items-center justify-between text-[12px] text-[#647080]">
                <span className="font-mono">{course.code}</span>
                <span className="font-mono">
                  {course.credits.toFixed(1)} 学分
                </span>
              </div>
              <div className="mt-1.5 text-[15px] font-semibold text-[#16202C]">
                {course.name}
              </div>
              <div className="mt-3 flex items-center justify-between text-[12px] text-[#647080]">
                <span className="font-mono text-[#C97A00]">
                  {course.recommendAverage !== null
                    ? `课程推荐度 ${course.recommendAverage.toFixed(1)}`
                    : '有效打分不足 4 份'}
                </span>
                <span className="font-mono">
                  {course.reviewCount} 评 · {course.resourceCount} 资料
                </span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[#D8DEE7] bg-[#F7F9FB] px-6 py-12 text-center">
          <p className="text-[15px] font-medium text-[#424D5C]">暂无关联课程</p>
          <p className="mt-2 text-[13px] text-[#8A94A3]">
            该教师目前还没有可展示的开设课程。
          </p>
          <div className="mt-4">
            <Link
              href="/courses"
              className="inline-flex rounded-lg border border-[#D5DCE4] bg-white px-3.5 py-1.5 text-[12.5px] font-medium text-[#16202C] hover:bg-[#F2F5F9]"
            >
              返回全部课程
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
