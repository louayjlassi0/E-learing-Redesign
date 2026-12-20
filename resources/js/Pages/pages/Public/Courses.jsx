import { useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Container, CourseCard } from '@/Components/UI';
import { CatalogHero, GuestBand, NoResults, Pill, ResultsBar, SearchBox, useLiveSearch } from '@/Components/Catalog';

const CATEGORIES = [
    ['All', null],
    ['Tech', 'bg-mist-500'],
    ['Data', 'bg-coral-400'],
    ['Design', 'bg-graphite-500'],
    ['Business', 'bg-mist-300'],
];

export default function Courses({ courses, filters, counts, meta }) {
    const { auth } = usePage().props;
    const [q, setQ] = useState(filters.q || '');

    // Always read the filters the server last applied (avoids stale values in the debounce)
    const latest = useRef(filters);
    latest.current = filters;

    const go = (extra = {}) => {
        const f = latest.current;
        const params = { q, category: f.category, sort: f.sort, ...extra };
        if (!params.q) delete params.q;
        if (params.category === 'All') delete params.category;
        if (params.sort === 'popular') delete params.sort;
        router.get(route('catalog.courses'), params, { preserveState: true, preserveScroll: true, replace: true });
    };

    // Search while typing
    useLiveSearch(q, 300, () => {
        if ((latest.current.q || '') !== q) go();
    });

    const hasFilters = Boolean(filters.q) || filters.category !== 'All' || filters.sort !== 'popular';
    const clear = () => {
        setQ('');
        router.get(route('catalog.courses'), {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    // The most popular course gets a wide featured card when nothing is filtered
    const showFeatured = courses.length >= 3 && !filters.q && filters.category === 'All' && filters.sort === 'popular';

    return (
        <PublicLayout>
            <Head title="Courses" />

            <CatalogHero
                title="Find your next"
                highlight="course"
                text="Lessons written by real teachers. Finish a course, earn a certificate, then apply to an internship."
                figures={[[meta.courses, 'courses'], [meta.lessons, 'lessons'], [meta.learners, 'learners']]}
            >
                <SearchBox value={q} onChange={setQ} placeholder="Search by topic, for example Python or UX" label="Search courses" />
            </CatalogHero>

            <Container className="py-10">
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map(([name, dot]) => (
                            <Pill key={name} dot={dot} count={counts[name]} active={filters.category === name} onClick={() => go({ category: name })}>
                                {name}
                            </Pill>
                        ))}
                    </div>

                    <label className="flex items-center gap-2 text-sm font-semibold text-graphite-600">
                        Sort by
                        <select className="input w-44 rounded-full" value={filters.sort} onChange={(e) => go({ sort: e.target.value })}>
                            <option value="popular">Most popular</option>
                            <option value="rating">Top rated</option>
                            <option value="newest">Newest</option>
                        </select>
                    </label>
                </div>

                <ResultsBar count={courses.length} noun="course" onClear={hasFilters ? clear : null} />

                {courses.length ? (
                    <div key={`${filters.q}|${filters.category}|${filters.sort}`} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {courses.map((c, i) => (
                            <CourseCard key={c.id} course={c} delay={i * 70} featured={showFeatured && i === 0} />
                        ))}
                    </div>
                ) : (
                    <NoResults title="No course matches" text="Try another word, or pick a different category." onClear={hasFilters ? clear : null} />
                )}

                {!auth.user && (
                    <GuestBand title="Teach what you know" text="Publish a course and reach students on Atrium." button="Become a teacher" />
                )}
            </Container>
        </PublicLayout>
    );
}
