import { Head, Link } from '@inertiajs/react';

export default function Certificate({ student, course, teacher, lessons, date, code }) {
    return (
        <div className="min-h-screen bg-graphite-100 p-6 print:bg-white print:p-0">
            <Head title={`Certificate - ${course}`} />

            <div className="mx-auto mb-4 flex max-w-4xl flex-wrap items-center justify-between gap-3 print:hidden">
                <Link href={route('student.courses')} className="btn btn-sm">Back to my courses</Link>
                <button onClick={() => window.print()} className="btn btn-primary btn-sm">Print or save as PDF</button>
            </div>

            <div className="mx-auto max-w-4xl border-[10px] border-double border-graphite-800 bg-white px-8 py-14 text-center sm:px-16">
                <div className="serif flex items-center justify-center gap-3 text-3xl font-semibold">
                    <span className="grid h-10 w-10 place-items-center rounded-lg bg-coral-600 text-xl text-white">A</span>
                    Atrium
                </div>

                <p className="mt-10 text-sm font-semibold tracking-widest text-graphite-500">CERTIFICATE OF COMPLETION</p>
                <p className="mt-8 text-graphite-600">This certifies that</p>
                <h1 className="serif mt-3 text-5xl font-semibold text-graphite-900 sm:text-6xl">{student}</h1>
                <p className="mt-8 text-graphite-600">has successfully completed all {lessons} lessons of the course</p>
                <h2 className="serif mt-3 text-3xl font-semibold text-coral-700 sm:text-4xl">{course}</h2>
                <p className="mt-2 text-graphite-600">taught by {teacher}</p>

                <div className="mt-14 flex flex-wrap items-end justify-between gap-6 text-left">
                    <div>
                        <p className="text-sm text-graphite-500">Date</p>
                        <p className="border-t border-graphite-400 pt-1 font-semibold">{date}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-graphite-500">Certificate ID</p>
                        <p className="border-t border-graphite-400 pt-1 font-mono font-semibold">{code}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
