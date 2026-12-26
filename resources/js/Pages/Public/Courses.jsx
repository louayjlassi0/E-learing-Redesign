import { useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { useLiveSearch } from '@/Components/Catalog';
import { BrowsePage, useLoading, Chip, CtaBand, Empty, FilterBar, ResultsLine, SearchField } from '@/Components/Browse';
import { LibraryHero, ShelfSkeletons, Shelves } from '@/Components/Library';

const CATEGORIES = [
    ['All', null],
    ['Tech', '#6A63F5'],
    ['Data', '#2EC4B6'],
    ['Design', '#FF8FA3'],
    ['Business', '#FFC857'],
];

export default function Courses({ courses, filters, counts, meta }) {
    const { auth } = usePage().props;
    const [q, setQ] = useState(filters.q || '');

    // Always read the filters the server last applied (avoids stale values in the debounce)
    const latest = useRef(filters);
    latest.current = filters;

    const [loading, visit] = useLoading();

    const go = (extra = {}) => {
        const f = latest.current;
        const params = { q, category: f.category, sort: f.sort, ...extra };
        if (!params.q) delete params.q;
        if (params.category === 'All') delete params.category;
        if (params.sort === 'popular') delete params.sort;
        router.get(route('catalog.courses'), params, { preserveState: true, preserveScroll: true, replace: true, ...visit });
    };

    // Search while typing
    useLiveSearch(q, 300, () => {
        if ((latest.current.q || '') !== q) go();
    });

    const hasFilters = Boolean(filters.q) || filters.category !== 'All' || filters.sort !== 'popular';
    const clear = () => {
        setQ('');
        router.get(route('catalog.courses'), {}, { preserveState: true, preserveScroll: true, replace: true, ...visit });
    };

    // The most popular course gets a bookmark when nothing is filtered
    const showFeatured = courses.length >= 3 && !filters.q && filters.category === 'All' && filters.sort === 'popular';

    return (
        <PublicLayout>
            <Head title="Courses" />
            <BrowsePage>
                <LibraryHero courses={courses} meta={meta}>
                    <SearchField value={q} onChange={setQ} placeholder="Search by topic, for example Python or UX" label="Search courses" />
                </LibraryHero>

                <div className="bw-wrap bw-body">
                    <FilterBar
                        right={
                            <label className="bw-sort">
                                Sort by
                                <select value={filters.sort} onChange={(e) => go({ sort: e.target.value })}>
                                    <option value="popular">Most popular</option>
                                    <option value="rating">Top rated</option>
                                    <option value="newest">Newest</option>
                                </select>
                            </label>
                        }
                    >
                        {CATEGORIES.map(([name, dot]) => (
                            <Chip key={name} dot={dot} count={counts[name]} active={filters.category === name} onClick={() => go({ category: name })}>
                                {name}
                            </Chip>
                        ))}
                    </FilterBar>

                    <ResultsLine count={courses.length} noun="course" onClear={hasFilters ? clear : null} />

                    <div id="results" />
                    {loading ? <ShelfSkeletons /> : courses.length ? (
                        <Shelves key={`${filters.q}|${filters.category}|${filters.sort}`} courses={courses} featured={showFeatured} />
                    ) : (
                        <Empty
                            title={hasFilters ? 'No course matches' : 'No courses yet'}
                            text={hasFilters ? 'Try another word, or pick a different category.' : 'New courses will show up here as soon as they are published.'}
                            onClear={hasFilters ? clear : null}
                        />
                    )}

                    {!auth.user && (
                        <CtaBand title="Teach what you know" text="Publish a course and reach students on Stepwise." button="Become a teacher" href={route('register')} />
                    )}
                </div>
            </BrowsePage>
        </PublicLayout>
    );
}
