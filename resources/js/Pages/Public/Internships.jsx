import { useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { useLiveSearch } from '@/Components/Catalog';
import { BrowsePage, useLoading, Chip, CtaBand, Empty, FilterBar, ResultsLine, SearchField } from '@/Components/Browse';
import { DeparturesHero, PassSkeletons, Passes } from '@/Components/Departures';

const MODES = [
    ['All', null],
    ['Remote', '#6A63F5'],
    ['Hybrid', '#FFB938'],
    ['On-site', '#14173A'],
];

export default function Internships({ offers, filters, counts, meta }) {
    const { auth } = usePage().props;
    const [q, setQ] = useState(filters.q || '');

    const latest = useRef(filters);
    latest.current = filters;

    const [loading, visit] = useLoading();

    const go = (extra = {}) => {
        const f = latest.current;
        const params = { q, mode: f.mode, ...extra };
        if (!params.q) delete params.q;
        if (params.mode === 'All') delete params.mode;
        router.get(route('catalog.internships'), params, { preserveState: true, preserveScroll: true, replace: true, ...visit });
    };

    useLiveSearch(q, 300, () => {
        if ((latest.current.q || '') !== q) go();
    });

    const hasFilters = Boolean(filters.q) || filters.mode !== 'All';
    const clear = () => {
        setQ('');
        router.get(route('catalog.internships'), {}, { preserveState: true, preserveScroll: true, replace: true, ...visit });
    };

    return (
        <PublicLayout>
            <Head title="Internship offers" />
            <BrowsePage>
                <DeparturesHero offers={offers} meta={meta}>
                    <SearchField value={q} onChange={setQ} placeholder="Search by role, company or skill" label="Search internships" />
                </DeparturesHero>

                <div className="bw-wrap bw-body">
                    <FilterBar>
                        {MODES.map(([name, dot]) => (
                            <Chip key={name} dot={dot} count={counts[name]} active={filters.mode === name} onClick={() => go({ mode: name })}>
                                {name}
                            </Chip>
                        ))}
                    </FilterBar>

                    <ResultsLine count={offers.length} noun="offer" onClear={hasFilters ? clear : null} />

                    {loading ? <PassSkeletons /> : offers.length ? (
                        <Passes key={`${filters.q}|${filters.mode}`} offers={offers} />
                    ) : (
                        <Empty
                            kind="internship"
                            title={hasFilters ? 'No offer matches' : 'No offers yet'}
                            text={hasFilters ? 'Loosen your filters to see more internships.' : 'New internship offers will show up here as soon as they are posted.'}
                            onClear={hasFilters ? clear : null}
                        />
                    )}

                    {!auth.user && (
                        <CtaBand title="Looking for interns?" text="Create a teacher account and post your own internship offer." button="Post an offer" href={route('register')} />
                    )}
                </div>
            </BrowsePage>
        </PublicLayout>
    );
}
