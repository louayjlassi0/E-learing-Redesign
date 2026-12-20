import { useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Container } from '@/Components/UI';
import { CatalogHero, GuestBand, NoResults, OfferCard, Pill, ResultsBar, SearchBox, useLiveSearch } from '@/Components/Catalog';

const MODES = [
    ['All', null],
    ['Remote', 'bg-mist-500'],
    ['Hybrid', 'bg-coral-400'],
    ['On-site', 'bg-graphite-700'],
];

export default function Internships({ offers, filters, counts, meta }) {
    const { auth } = usePage().props;
    const [q, setQ] = useState(filters.q || '');

    const latest = useRef(filters);
    latest.current = filters;

    const go = (extra = {}) => {
        const f = latest.current;
        const params = { q, mode: f.mode, ...extra };
        if (!params.q) delete params.q;
        if (params.mode === 'All') delete params.mode;
        router.get(route('catalog.internships'), params, { preserveState: true, preserveScroll: true, replace: true });
    };

    useLiveSearch(q, 300, () => {
        if ((latest.current.q || '') !== q) go();
    });

    const hasFilters = Boolean(filters.q) || filters.mode !== 'All';
    const clear = () => {
        setQ('');
        router.get(route('catalog.internships'), {}, { preserveState: true, preserveScroll: true, replace: true });
    };

    return (
        <PublicLayout>
            <Head title="Internship offers" />

            <CatalogHero
                title="Find your next"
                highlight="internship"
                text="Offers posted by teachers and partner companies. Send your CV and talk directly with the person who posted it."
                figures={[[meta.offers, 'open offers'], [meta.companies, 'companies'], [meta.places, 'places']]}
            >
                <SearchBox value={q} onChange={setQ} placeholder="Search by role, company or skill" label="Search internships" />
            </CatalogHero>

            <Container className="py-10">
                <div className="mb-6 flex flex-wrap gap-2">
                    {MODES.map(([name, dot]) => (
                        <Pill key={name} dot={dot} count={counts[name]} active={filters.mode === name} onClick={() => go({ mode: name })}>
                            {name}
                        </Pill>
                    ))}
                </div>

                <ResultsBar count={offers.length} noun="offer" onClear={hasFilters ? clear : null} />

                {offers.length ? (
                    <div key={`${filters.q}|${filters.mode}`} className="grid gap-5 md:grid-cols-2">
                        {offers.map((o, i) => <OfferCard key={o.id} offer={o} delay={i * 70} />)}
                    </div>
                ) : (
                    <NoResults title="No offer matches" text="Loosen your filters to see more internships." onClear={hasFilters ? clear : null} />
                )}

                {!auth.user && (
                    <GuestBand title="Looking for interns?" text="Create a teacher account and post your own internship offer." button="Post an offer" />
                )}
            </Container>
        </PublicLayout>
    );
}
