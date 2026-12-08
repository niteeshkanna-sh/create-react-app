import { Link } from '../components/SiteLink';
import postData from '../data/posts.json';
import { Reveal } from '../components/Reveal';
import { PageHeader } from './PageHeader';
import { BrandPanel } from '../components/BrandPanel';

/**
 * The article list.
 *
 * Posts live in posts.json and each one has its own page at /blog/<slug>.
 * The empty state is kept rather than deleted: an honest "nothing here yet" is
 * better than a list of invented articles, and if every post were ever removed
 * this page should say so rather than render a heading over nothing.
 *
 * It was five identical boxes stacked down the page, each the full 1376 of the
 * container, which gave two problems at once. Nothing said which article to
 * read -- five boxes of the same size and colour is a list that has made no
 * recommendation -- and the excerpt ran the whole width, around 150 characters
 * to the line where prose is read comfortably at 60 to 80.
 *
 * So: the newest one gets the room and the dark panel, and the rest sit in a
 * grid of two or three where the measure comes out right on its own. No
 * photographs, because there are none -- every post shares the one blog-hero
 * image and the drawn scenes are all vehicles, so pairing "KM limits
 * explained" with a picture of a wedding car would be worse than type alone.
 */

const { posts } = postData;

const readable = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

/**
 * Roughly how long the article takes, in minutes.
 *
 * Counted from the body rather than stored, so it cannot drift from the text
 * the way a hand-typed figure would. 200 words a minute is the usual figure
 * for ordinary prose, and the answer is rounded to a whole minute and never
 * less than one -- "0 min read" on a short post reads as a bug.
 *
 * It is here because a date alone does not help anybody choose. "4 min" is
 * the question somebody actually has at a list of five articles.
 */
function minutesToRead(body: readonly { v: string | string[] }[]): number {
  // A block's value is a paragraph or a heading, or the items of a list --
  // which are words somebody reads too, so they are counted rather than
  // skipped. The compiler is what caught that: the first version of this
  // took `v: string` and the list blocks would not have gone through it.
  const words = body.reduce((n, block) => {
    const text = Array.isArray(block.v) ? block.v.join(' ') : String(block.v ?? '');
    return n + text.trim().split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / 200));
}

/** Date and length, in the one line that sits above every title. */
function Meta({ date, minutes, tone }: { date: string; minutes: number; tone: 'dark' | 'light' }) {
  return (
    <p
      className={`flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-semibold tracking-wide uppercase ${
        tone === 'dark' ? 'text-gold-light' : 'text-gold-deep'
      }`}
    >
      <time dateTime={date}>{readable(date)}</time>
      {/* The same gold hairline the car cards use between their terms. */}
      <span
        aria-hidden="true"
        className={`h-3 w-0.5 shrink-0 rounded-full ${tone === 'dark' ? 'bg-gold/70' : 'bg-gold-mid'}`}
      />
      <span>{minutes} min read</span>
    </p>
  );
}

export function Blog() {
  // Newest first, decided here rather than relied on in the file: a post added
  // at the bottom of posts.json should not land at the bottom of the page.
  const ordered = [...posts].sort((a, b) => b.date.localeCompare(a.date));
  const [latest, ...rest] = ordered;

  return (
    <>
      <PageHeader
        photo="blog-hero"
        imageAlt="Driving routes and travel tips around Kanyakumari district"
        scene="coast"
        title="Blog"
        intro="Answers to the things people ask before they rent a vehicle — documents, distances, what a day out really takes, and what the roads are like."
      />

      <section className="mx-auto max-w-[86rem] px-5 py-16 sm:px-8 lg:px-12">
        {ordered.length === 0 ? (
          <BrandPanel title="Nothing here yet">
            We have not published anything so far. In the meantime, the fastest
            way to get an answer is to ask us directly.
          </BrandPanel>
        ) : (
          <>
            {/* The newest one, given the room. One link around the whole
                panel rather than a heading link and a "Read it" link to the
                same page: two links to one article is two tab stops and two
                announcements for one destination. */}
            <Reveal>
              <Link
                to={`/blog/${latest.slug}`}
                className="group block overflow-hidden rounded-[20px] bg-navy p-7 text-white transition hover:bg-navy-deep focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold sm:p-10 lg:p-12"
              >
                <p className="eyebrow-gold text-[11px]">Latest</p>
                <div className="mt-5 max-w-3xl">
                  <Meta date={latest.date} minutes={minutesToRead(latest.body)} tone="dark" />
                  <h2 className="mt-3 text-[1.6rem] leading-tight font-bold tracking-tight sm:text-4xl">
                    {latest.title}
                  </h2>
                  <p className="mt-4 text-[15px] leading-relaxed text-white/75 sm:text-base">
                    {latest.excerpt}
                  </p>
                  <span className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy transition group-hover:bg-gold-light">
                    Read it
                    <span aria-hidden="true" className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </span>
                </div>
              </Link>
            </Reveal>

            {rest.length === 0 ? null : (
              <>
                <h2 className="mt-16 text-xl font-bold tracking-tight text-navy sm:text-2xl">
                  More from the blog
                </h2>

                {/* Two across, and not three. The measure is half the
                    reason for a grid at all -- at the full width of this
                    container an excerpt ran about 150 characters to the
                    line -- and two is what leaves no orphan: four articles
                    in threes is a row of three and one card sitting beside
                    a hole the size of two. */}
                <ul className="mt-6 grid gap-5 sm:grid-cols-2">
                  {rest.map((post, i) => (
                    <li key={post.slug} className="h-full">
                      <Reveal delay={i * 60} className="h-full">
                        <Link
                          to={`/blog/${post.slug}`}
                          className="card-lift group flex h-full flex-col rounded-[16px] border border-line bg-white p-6 shadow-[0_10px_30px_rgba(60,42,12,0.07)] transition focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                        >
                          <Meta date={post.date} minutes={minutesToRead(post.body)} tone="light" />
                          <h3 className="mt-2.5 text-lg leading-snug font-bold tracking-tight text-navy transition group-hover:text-gold-deep">
                            {post.title}
                          </h3>
                          {/* Clamped so the cards in a row end level. The
                              whole excerpt is on the article itself, which
                              is one tap away. */}
                          <p className="mt-2.5 line-clamp-3 text-[14.5px] leading-relaxed text-ink-dim">
                            {post.excerpt}
                          </p>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-gold-deep">
                            Read it
                            <span aria-hidden="true" className="transition group-hover:translate-x-1">
                              →
                            </span>
                          </span>
                        </Link>
                      </Reveal>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </>
        )}
      </section>
    </>
  );
}
