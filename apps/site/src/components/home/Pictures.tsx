import { WORLD_NAMES, worldStill } from '@/lib/worlds';

/** The printed pictures of the website, running past in two rows at their printed size. */
export function Pictures() {
  const half = Math.ceil(WORLD_NAMES.length / 2);
  const rows = [WORLD_NAMES.slice(0, half), WORLD_NAMES.slice(half)];
  return (
    <section className="home-reel" aria-label="官网画面">
      {rows.map((names, r) => (
        <div key={r} className="home-reel-row" data-back={r % 2 === 1 || undefined}>
          {[...names, ...names].map((name, i) => (
            <img key={i} src={worldStill(name)} alt="" width={480} height={288} decoding="async" fetchPriority="low" className="pix" />
          ))}
        </div>
      ))}
    </section>
  );
}
