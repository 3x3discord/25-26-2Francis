import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  GraduationCap,
  LayoutGrid,
  Search,
  Table2,
  Users,
  X,
} from 'lucide-react';
import { MemberCategory, MemberProfile } from '../types/chronicle';

interface MembersPageProps {
  teachers: MemberProfile[];
  students: MemberProfile[];
  initialCategory?: 'all' | MemberCategory;
  onBackToOverview: () => void;
}

export function MembersPage({
  teachers,
  students,
  initialCategory = 'all',
  onBackToOverview,
}: MembersPageProps) {
  const [categoryFilter, setCategoryFilter] = useState<'all' | MemberCategory>(
    initialCategory
  );
  const [studentViewMode, setStudentViewMode] = useState<'table' | 'cards'>('table');
  const [teacherViewMode, setTeacherViewMode] = useState<'table' | 'cards'>('table');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setCategoryFilter(initialCategory);
  }, [initialCategory]);

  const q = searchQuery.trim().toLowerCase();

  const filterList = (list: MemberProfile[]) => {
    if (!q) return list;
    return list.filter((member) => {
      const text = [
        String(member.indexNumber),
        member.name,
        member.nameCL ?? '',
        member.email ?? '',
        member.cca ?? '',
        member.birthday ?? '',
        member.leadership ?? '',
        member.tshirtNumber !== undefined ? String(member.tshirtNumber) : '',
        member.subject ?? '',
        member.pigeonhole !== undefined ? String(member.pigeonhole) : '',
        member.timeTaught ?? '',
        member.role ?? '',
        member.details ?? '',
      ]
        .join(' ')
        .toLowerCase();
      return text.includes(q);
    });
  };

  const filteredTeachers = filterList(teachers);
  const filteredStudents = filterList(students);

  const showTeachers = categoryFilter === 'all' || categoryFilter === 'Teachers';
  const showStudents = categoryFilter === 'all' || categoryFilter === 'Students';

  return (
    <section
      aria-label="Class Members Directory"
      className="max-w-6xl mx-auto px-6 py-12 lg:py-16"
    >
      {/* Top Breadcrumb & Header */}
      <div className="pb-8 border-b border-hairline flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <button
            type="button"
            onClick={onBackToOverview}
            className="inline-flex items-center gap-2 text-xs font-medium text-azure hover:underline underline-offset-4 cursor-pointer mb-4"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Overview</span>
          </button>

          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            2 Francis 2026 · People of the Chronicle
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-5xl font-medium tracking-tight text-ink text-balance">
            Members Directory
          </h1>
          <p className="mt-2 text-sm text-ink-muted max-w-xl">
            The students and teachers who shaped our journey from 1 Francis 2025 through 2 Francis 2026.
          </p>
        </div>

        {/* Category Filter Tabs & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div
            role="group"
            aria-label="Filter members by category"
            className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline self-start"
          >
            {(['all', 'Students', 'Teachers'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-paper text-ink shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {cat === 'all'
                  ? `All (${students.length + teachers.length})`
                  : cat === 'Students'
                  ? `Students (${students.length})`
                  : `Teachers (${teachers.length})`}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, subject, CCA..."
              aria-label="Search members"
              className="w-full pl-9 pr-8 py-2 text-sm bg-paper border border-hairline rounded-md text-ink placeholder:text-ink-muted/70 focus:outline-none focus:ring-2 focus:ring-lapis"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear member search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-12 space-y-16">
        {/* Students Category */}
        {showStudents && (
          <div>
            <div className="pb-4 border-b border-ink/20 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <Users className="w-5 h-5 text-azure" strokeWidth={1.75} />
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
                  Students
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {filteredStudents.length} of {students.length} Students
                </span>

                <div
                  role="group"
                  aria-label="Student layout view"
                  className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline"
                >
                  <button
                    type="button"
                    onClick={() => setStudentViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      studentViewMode === 'table'
                        ? 'bg-paper text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStudentViewMode('cards')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      studentViewMode === 'cards'
                        ? 'bg-paper text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                </div>
              </div>
            </div>

            {filteredStudents.length === 0 ? (
              <div className="mt-6 py-10 px-6 bg-limestone/60 border border-hairline rounded-sm text-center">
                <p className="font-serif text-xl text-ink">
                  No matching students found
                </p>
                <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
                  Try clearing your search filter.
                </p>
              </div>
            ) : studentViewMode === 'table' ? (
              <div className="mt-6 overflow-x-auto border border-hairline rounded-sm bg-paper">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-limestone border-b border-hairline font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      <th className="py-3 px-3.5 font-medium tabular-nums">#</th>
                      <th className="py-3 px-3.5 font-medium">Name</th>
                      <th className="py-3 px-3.5 font-medium">Name (CL)</th>
                      <th className="py-3 px-3.5 font-medium">Email</th>
                      <th className="py-3 px-3.5 font-medium">CCA</th>
                      <th className="py-3 px-3.5 font-medium">Birthday</th>
                      <th className="py-3 px-3.5 font-medium">Leadership / Rep</th>
                      <th className="py-3 px-3.5 font-medium text-right tabular-nums whitespace-nowrap">
                        T-Shirt No.
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {filteredStudents.map((student) => (
                      <tr
                        key={student.id}
                        className="hover:bg-limestone/50 transition-colors"
                      >
                        <td className="py-3 px-3.5 font-mono text-xs text-ink-muted tabular-nums">
                          {student.indexNumber}
                        </td>
                        <td className="py-3 px-3.5 font-medium text-ink whitespace-nowrap">
                          {student.name}
                        </td>
                        <td className="py-3 px-3.5 text-ink whitespace-nowrap">
                          {student.nameCL ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-xs text-ink-muted whitespace-nowrap">
                          {student.email ? (
                            <a
                              href={`mailto:${student.email}`}
                              className="hover:text-azure hover:underline underline-offset-4"
                            >
                              {student.email}
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-3 px-3.5 text-ink whitespace-nowrap">
                          {student.cca ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 text-ink-muted whitespace-nowrap tabular-nums">
                          {student.birthday ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 text-ink whitespace-nowrap">
                          {student.leadership || '-'}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-xs font-medium text-ink text-right tabular-nums">
                          {student.tshirtNumber ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredStudents.map((student) => (
                  <article
                    key={student.id}
                    className="p-5 bg-limestone/60 border border-hairline rounded-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                        <span>No. {String(student.indexNumber).padStart(2, '0')}</span>
                        <span>Jersey #{student.tshirtNumber ?? '-'}</span>
                      </div>

                      <h3 className="mt-2 font-serif text-xl font-semibold text-ink leading-snug">
                        {student.name}
                      </h3>
                      {student.nameCL && student.nameCL !== '-' && (
                        <p className="mt-0.5 text-sm text-ink-muted">
                          {student.nameCL}
                        </p>
                      )}

                      <dl className="mt-4 pt-3 border-t border-hairline space-y-1.5 text-xs">
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">CCA</dt>
                          <dd className="text-ink font-medium text-right">
                            {student.cca ?? '-'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">Birthday</dt>
                          <dd className="text-ink text-right tabular-nums">
                            {student.birthday ?? '-'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">Leadership</dt>
                          <dd className="text-ink font-medium text-right">
                            {student.leadership || '-'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {student.email && (
                      <a
                        href={`mailto:${student.email}`}
                        className="mt-4 pt-3 border-t border-hairline font-mono text-[11px] text-ink-muted hover:text-azure truncate"
                      >
                        {student.email}
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Teachers Category */}
        {showTeachers && (
          <div>
            <div className="pb-4 border-b border-ink/20 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <GraduationCap className="w-5 h-5 text-azure" strokeWidth={1.75} />
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-ink">
                  Teachers
                </h2>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-ink-muted tabular-nums">
                  {filteredTeachers.length} of {teachers.length}{' '}
                  {teachers.length === 1 ? 'Teacher' : 'Teachers'}
                </span>

                <div
                  role="group"
                  aria-label="Teacher layout view"
                  className="inline-flex items-center p-1 bg-parchment rounded-md border border-hairline"
                >
                  <button
                    type="button"
                    onClick={() => setTeacherViewMode('table')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      teacherViewMode === 'table'
                        ? 'bg-paper text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Table2 className="w-3.5 h-3.5" />
                    <span>Table</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTeacherViewMode('cards')}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${
                      teacherViewMode === 'cards'
                        ? 'bg-paper text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>Cards</span>
                  </button>
                </div>
              </div>
            </div>

            {filteredTeachers.length === 0 ? (
              <div className="mt-6 py-10 px-6 bg-limestone/60 border border-hairline rounded-sm text-center">
                <p className="font-serif text-xl text-ink">
                  {q ? 'No matching teachers found' : 'Teacher Profiles Ready'}
                </p>
                <p className="mt-1.5 text-sm text-ink-muted max-w-md mx-auto">
                  {q
                    ? 'Try clearing your search filter.'
                    : 'Share the names and details of your teachers anytime to add them to this section.'}
                </p>
              </div>
            ) : teacherViewMode === 'table' ? (
              <div className="mt-6 overflow-x-auto border border-hairline rounded-sm bg-paper">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-limestone border-b border-hairline font-mono text-[11px] uppercase tracking-wider text-ink-muted">
                      <th className="py-3 px-3.5 font-medium tabular-nums">#</th>
                      <th className="py-3 px-3.5 font-medium">Subject</th>
                      <th className="py-3 px-3.5 font-medium">Name</th>
                      <th className="py-3 px-3.5 font-medium whitespace-nowrap">Time Taught</th>
                      <th className="py-3 px-3.5 font-medium">Role</th>
                      <th className="py-3 px-3.5 font-medium">Email</th>
                      <th className="py-3 px-3.5 font-medium text-right tabular-nums whitespace-nowrap">
                        Pigeonhole No.
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-hairline">
                    {filteredTeachers.map((teacher) => (
                      <tr
                        key={teacher.id}
                        className="hover:bg-limestone/50 transition-colors"
                      >
                        <td className="py-3 px-3.5 font-mono text-xs text-ink-muted tabular-nums">
                          {teacher.indexNumber}
                        </td>
                        <td className="py-3 px-3.5 font-medium text-ink whitespace-nowrap">
                          {teacher.subject ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 font-medium text-ink whitespace-nowrap">
                          {teacher.name}
                        </td>
                        <td className="py-3 px-3.5 text-ink whitespace-nowrap tabular-nums">
                          {teacher.timeTaught ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 text-ink-muted whitespace-nowrap">
                          {teacher.role ?? '-'}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-xs text-ink-muted whitespace-nowrap">
                          {teacher.email ? (
                            <a
                              href={`mailto:${teacher.email}`}
                              className="hover:text-azure hover:underline underline-offset-4"
                            >
                              {teacher.email}
                            </a>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-xs font-medium text-ink text-right tabular-nums whitespace-nowrap">
                          {teacher.pigeonhole ?? '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredTeachers.map((teacher, idx) => (
                  <article
                    key={teacher.id}
                    className="p-5 bg-limestone/60 border border-hairline rounded-sm flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-ink-muted tabular-nums">
                        <span>Teacher · {String(idx + 1).padStart(2, '0')}</span>
                        <span>{teacher.subject ?? 'Faculty'}</span>
                      </div>

                      <h3 className="mt-2 font-serif text-2xl font-medium text-ink leading-snug">
                        {teacher.name}
                      </h3>

                      {teacher.role && teacher.role !== '-' && (
                        <p className="mt-1 text-xs font-medium text-azure">
                          {teacher.role}
                        </p>
                      )}

                      {teacher.details && (
                        <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                          {teacher.details}
                        </p>
                      )}

                      <dl className="mt-4 pt-3 border-t border-hairline space-y-1.5 text-xs">
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">Subject</dt>
                          <dd className="text-ink font-medium text-right">
                            {teacher.subject ?? '-'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">Time Taught</dt>
                          <dd className="text-ink font-medium text-right tabular-nums">
                            {teacher.timeTaught ?? '-'}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="font-mono text-ink-muted uppercase">Pigeonhole</dt>
                          <dd className="text-ink font-medium text-right tabular-nums">
                            {teacher.pigeonhole ?? '-'}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {teacher.email && (
                      <a
                        href={`mailto:${teacher.email}`}
                        className="mt-4 pt-3 border-t border-hairline font-mono text-[11px] text-ink-muted hover:text-azure truncate"
                      >
                        {teacher.email}
                      </a>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
