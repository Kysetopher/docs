import type { ReactNode } from "react";
import type { DocRecord, DocSpace } from "@/lib/records/doc-types";
import type { DocSection } from "@/components/docs/DocumentationPage";

/*
 * AI video production — how we make music videos that mix a 3D stage, a
 * sculpted 3D character and AI painting passes (the World Music "Trouble"
 * video is the worked example). Source of truth for the tooling:
 * Production-studio-harness docs/STUDIO.md, EDITOR.md, WORKFLOWS.md,
 * COMFYUI.md and assets/generated/trouble/LOG.md. As of 2 Dec 2026; update
 * as the process changes.
 *
 * Every topic lives on exactly one page; each clip and image appears once.
 * Media in public/video-production/ is built from the real files of each pass
 * by Production-studio-harness assets/generated/trouble/make_breakdowns.py
 * (clips) and make_doc_images.py (stills; ComfyUI graphs captured from the
 * workflow registry with the settings we used).
 */

const spaceId = "ai-video-production";
const AS_OF = "2 Dec 2026";
const MEDIA = "/video-production";

function createDoc(
  id: string,
  cardTitle: string,
  cardDescription: string,
  headerTitle: string,
  headerDescription: string,
  cardIcon: string,
  sections: DocSection[],
): DocRecord {
  return {
    id,
    spaceId,
    href: `/spaces/${spaceId}/${id}`,
    cardTitle,
    cardDescription,
    cardIcon,
    header: { title: headerTitle, description: headerDescription, icon: cardIcon },
    sections,
  };
}

/* ---------------------------------------------------------------------- */
/* Small building blocks                                                   */
/* ---------------------------------------------------------------------- */

function Prose({ children }: { children: ReactNode }) {
  return <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">{children}</div>;
}

function Strong({ children }: { children: ReactNode }) {
  return <span className="font-semibold text-foreground">{children}</span>;
}

function Code({ children }: { children: ReactNode }) {
  return <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.8em] text-foreground">{children}</code>;
}

function Callout({ tone = "info", title, children }: { tone?: "info" | "warn"; title: string; children: ReactNode }) {
  const cls = tone === "warn" ? "border-amber-500/30 bg-amber-500/5" : "border-sky-500/30 bg-sky-500/5";
  return (
    <div className={`rounded-xl border p-4 ${cls}`}>
      <p className="mb-1 text-sm font-semibold text-foreground">{title}</p>
      <div className="text-sm leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border/70 bg-card">
      <table className="w-full border-collapse text-left text-xs">
        <thead>
          <tr className="border-b border-border/80 bg-muted/40 font-semibold text-foreground">
            {head.map((h) => (
              <th key={h} className="p-3">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40 text-muted-foreground">
          {rows.map((r, i) => (
            <tr key={i} className="align-top hover:bg-muted/20">
              {r.map((c, j) => (
                <td key={j} className={`p-3 ${j === 0 ? "font-medium text-foreground" : ""}`}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Steps({ items }: { items: ReactNode[] }) {
  return (
    <ol className="list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ol>
  );
}

function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
      {items.map((it, i) => (
        <li key={i}>{it}</li>
      ))}
    </ul>
  );
}

function Flow({ steps }: { steps: [string, string][] }) {
  return (
    <div className="grid gap-2 text-center text-xs sm:grid-cols-4">
      {steps.map(([t, d]) => (
        <div key={t} className="rounded-xl border border-border/60 bg-card p-3">
          <div className="font-semibold text-foreground">{t}</div>
          <div className="mt-1 text-muted-foreground">{d}</div>
        </div>
      ))}
    </div>
  );
}

/** A clip from the production: silent, looping, with what it shows. */
function Clip({ name, title, children }: { name: string; title: string; children?: ReactNode }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-border/70 bg-black">
      <video
        className="block aspect-video w-full"
        src={`${MEDIA}/${name}.mp4`}
        poster={`${MEDIA}/${name}.jpg`}
        autoPlay
        muted
        loop
        playsInline
        controls
        preload="metadata"
        aria-label={title}
      />
      <figcaption className="space-y-1 border-t border-border/70 bg-card p-3 text-xs leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground">{title}</span>
        {children ? <div>{children}</div> : null}
      </figcaption>
    </figure>
  );
}

/** A still (a sheet, a matte, a ComfyUI graph); click to open it full size. */
function Still({ name, title, children }: { name: string; title: string; children?: ReactNode }) {
  const src = `${MEDIA}/img/${name}.jpg`;
  return (
    <figure className="overflow-hidden rounded-xl border border-border/70 bg-black">
      <a href={src} target="_blank" rel="noreferrer">
        <img className="block w-full" src={src} alt={title} loading="lazy" />
      </a>
      <figcaption className="space-y-1 border-t border-border/70 bg-card p-3 text-xs leading-relaxed text-muted-foreground">
        <span className="font-semibold text-foreground">{title}</span>
        {children ? <div>{children}</div> : null}
      </figcaption>
    </figure>
  );
}

/* ====================================================================== */
/* 1. The pipeline                                                         */
/* ====================================================================== */

const pipelineSections: DocSection[] = [
  {
    id: "idea",
    title: "The idea",
    summary: "A deterministic 3D stage and a 3D stand-in, painted over by AI, frame by frame.",
    content: (
      <Prose>
        <p>
          Generative video alone can't hold a set, a character and a camera move together for minutes. So we build
          the <Strong>stage and the performance in 3D</Strong> — exact, repeatable, keyed to the music — then let AI
          do what it is good at: <Strong>paint</Strong>. The 3D decides <em>where</em> everything is; the painting
          decides <em>what it looks like</em>.
        </p>
        <Flow
          steps={[
            ["1. Song first", "Beat grid, sections, lyrics as heard → a screenplay timed to the song"],
            ["2. 3D stage", "Parametric set, painted backgrounds, light, cameras, mattes"],
            ["3. 3D character", "Sculpted head on a parametric body, rigged"],
            ["4. Motion", "Choreography as code on the beat; extra dancers, props, concert light"],
          ]}
        />
        <Flow
          steps={[
            ["5. Character paint", "Keys with a face LoRA + an art LoRA, in-betweens along the 3D motion"],
            ["6. Art passes", "Whole-frame style passes, AI transitions, ghost words"],
            ["7. Lip-sync", "A still + the vocal → a singing clip (LTX-2.3), pasted in"],
            ["8. Edit", "An edit list on the song → a base cut → the word pass"],
          ]}
        />
      </Prose>
    ),
  },
  {
    id: "one-shot",
    title: "One shot through every pass",
    content: (
      <Clip name="backward-dance" title="Trouble 0:42–0:50 — the backward dance (moonwalk → skips → running man)">
        The same eight seconds at four stages, in sync: the 3D mannequin with its follow camera → the matte that
        becomes the paint mask → the character painted on keys every 4 frames (face LoRA 0.9 + art LoRA 0.25,
        noise 0.52) with optical-flow in-betweens → a whole-frame art pass whose strength pulses on the beat. Each
        stage has its own page in this space.
      </Clip>
    ),
  },
  {
    id: "stack",
    title: "The stack",
    content: (
      <Table
        head={["Layer", "Tool", "What it does"]}
        rows={[
          ["3D + render", "Remotion + three.js", "Every frame rendered from the frame number: deterministic, re-renderable, any resolution"],
          ["Image + video AI", "ComfyUI (local, 8 GB GPU)", "SDXL inpaint / img2img with LoRAs, Hunyuan3D-2mini (image → mesh), LTX-2.3 (lip-sync), FILM (interpolation)"],
          ["LoRAs", "Trained locally (kohya)", "A face LoRA for the performer's likeness, an art LoRA for the painter's style"],
          ["Glue", "Python + Node scripts", "Crops, masks, key painting, optical-flow propagation, word passes, assembly"],
          ["Editor", "Studio editor (:3200)", "Runs ComfyUI workflows from a registry and files each output with a record of how it was made"],
        ]}
      />
    ),
  },
  {
    id: "rules",
    title: "Working rules",
    summary: "The habits that saved the most time.",
    content: (
      <Bullets
        items={[
          <><Strong>One change at a time.</Strong> Change one thing, look, then the next. Two changes at once and you can't tell which helped.</>,
          <><Strong>Test before you spend.</Strong> A still, then a few frames, then 1–3 seconds, before any long run. Full per-frame passes cost hours.</>,
          <><Strong>Mannequin first, paint last.</Strong> Approve motion, camera, staging and light on the bare 3D with the music, then paint.</>,
          <><Strong>Everything on the beat.</Strong> Moves, cuts, ramps, words and light are keyed to the song's beat grid.</>,
          <><Strong>Don't change the workflow to fix a failure.</Strong> If a few frames fail, repaint those frames the same way with a new seed.</>,
          <><Strong>Reuse before you repaint.</Strong> When a pass goes wrong in one second, cut back to the old frames for that second and keep the rest.</>,
          <><Strong>Judge it in context.</Strong> Splice every test into the running cut and watch it with the music.</>,
          <><Strong>Keep every version, log every decision</Strong> in the production's LOG.md.</>,
        ]}
      />
    ),
  },
  {
    id: "edit",
    title: "Assembling the edit",
    content: (
      <Prose>
        <p>
          The film is an <Strong>edit list</Strong> (JSON): song-time segments, each a source clip with an in-point or
          a painted frame sequence, plus <Strong>overlays</Strong> (alpha clips placed at a song time — a singing
          face). A script cuts each segment, scales to 1920×1080 @ 30, joins them and lays the song under it: the
          <Strong> base cut</Strong>. The words are a separate pass over the base cut, so text changes never rebuild a
          shot. Unshot shots stay in the list as placeholders; each new shot replaces one line and the cut rebuilds in
          minutes, checked against a contiguity test (no gaps between segments).
        </p>
        <Callout title="The loop with the artist">
          Every change goes out as a short clip of the section, or the whole running cut (first minute, then 1:20).
          The artist answers by eye and ear; each answer becomes one change, one new version and one LOG line.
        </Callout>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 2. The song and the lyrics                                              */
/* ====================================================================== */

const songSections: DocSection[] = [
  {
    id: "grid",
    title: "The beat grid and sections",
    content: (
      <Prose>
        <p>
          Every song is analysed once: tempo, the <Strong>beat grid</Strong> (Trouble: 94.74 BPM, beat n at
          10.97 + n × 0.633 s; a bar is 2.53 s), energy over time and the <Strong>sections</Strong>. The screenplay
          is laid on the sections, with the climax on the energy peak; cuts land on section lines and bars.
        </p>
      </Prose>
    ),
  },
  {
    id: "as-heard",
    title: "Lyrics as heard",
    summary: "The lyrics mix languages within a line and are partly sung sounds — the artist's ear is the ground truth.",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>Separate the vocal</Strong> (Demucs stems) and find the sung sounds with their timing.</>,
            <><Strong>Transcribe each line</Strong> with Whisper in several languages (en / es / fr / auto), then merge them with a local model into one draft.</>,
            <><Strong>The artist corrects it by ear</Strong>, syllable for syllable: drop words that aren't sung, replace a chunk with a real word only where it's the same sounds ("pat" → "oh", "halt" → "help"). Never smoothed into sentences, never a syllable added.</>,
            <><Strong>Corrections are kept as ground truth</Strong> and shown to the model as examples, so each round improves the rest.</>,
          ]}
        />
        <Clip name="lyrics-overlay" title="Trouble 0:08–0:14 — the lyrics on screen for correcting">
          The draft words and the sung sounds over the running cut, timed to the vocal, so the artist can correct a
          line while watching it.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "reading",
    title: "From lyrics to a story",
    content: (
      <Bullets
        items={[
          <><Strong>A reading</Strong> of the confirmed lyrics (a local model): the title's meaning, themes, characters and places with image prompts, a timed mood arc. A reading on unconfirmed lines latches onto misheard junk — confirm first.</>,
          <><Strong>A screenplay before any render:</Strong> one protagonist, every beat following from the last, beats on the song's sections.</>,
          <><Strong>Cast by the voice:</Strong> measure the singing pitch before deciding who sings. In Trouble the voice is high, so painted singing faces take the lines and the man sings the "trouble" hooks.</>,
          <><Strong>The words used in the video</Strong> (OH · NO · HELP! · TOO · SLOW DOWN · IN TROUBLE · TROUBLE) are the confirmed sung words at their exact times.</>,
        ]}
      />
    ),
  },
];

/* ====================================================================== */
/* 3. The 3D stage                                                         */
/* ====================================================================== */

const stageSections: DocSection[] = [
  {
    id: "parametric",
    title: "A parametric set",
    summary: "Built in code, every part with a seed, so it can be re-shaped and re-rendered forever.",
    content: (
      <Prose>
        <p>
          The set is three.js geometry generated from parameters, not a modelled scene file. The throne is lathed
          posts, extruded frames and <Strong>one continuous tufted panel whose every cushion is a different porcelain
          theatre mask</Strong> (a seeded relief function), with procedural wood, porcelain and stone textures. The
          courtroom is a stepped stone pedestal, wrecked balustrades, contorted columns and vessels whose bellies carry
          the same mask relief.
        </p>
        <Bullets
          items={[
            <><Strong>Design the hero first</Strong> on a black background from every angle, then the room around it.</>,
            <><Strong>Repeat the motif</Strong> (masks) on the props — vessels, braziers, posts — so the world reads as one design.</>,
            <><Strong>Ruin by rule:</Strong> per-bay states (intact / damaged / collapsed), fallen drums, rubble — seeded, not hand-placed.</>,
            <><Strong>Extend by option:</Strong> a two-level runway off the pedestal, with mask-crowned posts, is a switch on the hall — earlier shots render unchanged.</>,
          ]}
        />
        <Still name="throne-3d-angles" title="The throne in 3D, from every angle, before the room existed" />
        <Still name="throne-masks" title="Painted explorations of the mask-cushioned throne" />
        <Still name="mask-relief" title="The mask relief: one seeded function, every cushion a different face" />
      </Prose>
    ),
  },
  {
    id: "backgrounds",
    title: "Layered painted backgrounds",
    summary: "An AI-painted 360° skybox plus ~10 transparent painted shells for real parallax.",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>The skybox:</Strong> an equirectangular panorama (8192×4096) painted with SDXL in the art style — a giant ruined hall, with breaks in the walls where light comes in <em>from the same side as the 3D key light</em>.</>,
            <><Strong>The shells:</Strong> ~10 open cylinders at increasing radii (36 → 135 m), each a painted RGBA layer (chains, near ruins, arches, far columns) feathered top and bottom, with haze layers between. The nearest shell is close but sparse, the farthest dense.</>,
            <><Strong>The floor fades out</Strong> (a radial alpha from ~14 to 55 m) into the painted distance.</>,
          ]}
        />
        <Still name="skybox" title="The skybox panorama" />
        <Still name="hall-paintings" title="Painted hall studies the shells were cut from" />
        <Clip name="stage-reveal" title="Trouble 0:00–0:06 — the overlook">
          The parametric throne and pedestal in the painted hall: the shells parallax as the camera moves.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "light",
    title: "Light and grade",
    content: (
      <Bullets
        items={[
          <><Strong>One key light = the window</Strong> in the painting: warm, hard, high, casting shadows; a faint rim; almost no fill, so dark sides stay near-black (baroque).</>,
          <><Strong>Cinema stack:</Strong> ambient occlusion, depth of field, bloom, light shafts, floating dust, film grain, a crushed-black grade and a 2.39:1 letterbox.</>,
          <><Strong>A soft fill that travels with the camera</Strong> lifts faces in close-ups only.</>,
          <>Show lighting (spots, washes, strobes) is staging — see <Strong>Staging & Light</Strong>.</>,
        ]}
      />
    ),
  },
  {
    id: "cameras",
    title: "Cameras",
    content: (
      <Table
        head={["Kind", "How", "Use"]}
        rows={[
          ["Path", "Position + look-at, start → end, eased or linear", "Push-ins, pans, overlooks"],
          ["Orbit", "Around a point: radius, height, azimuth range", "Reveals of the hero object"],
          ["Follow", "The character's pelvis + an offset, averaged over the last ~0.5 s", "Following action (a fall, a dance): lags like an operator"],
          ["Face lock", "The face (from the pose) + an offset", "Close-ups that stay on a moving head"],
          ["Orbit-follow", "Circles the moving character, eased; height rises only in the last part", "A catwalk: in front at the start, behind him at the stop, at shoulder level for the next shot"],
          ["Lens swell", "The field of view opens mid-shot (40° → 62°) and closes again; the path doesn't change", "Showing what's around the character without moving the camera away"],
          ["Locked + zoom", "Fixed, centred on the stage's axis; the lens tightens over the shot (40° → 27°)", "Symmetric group choreography"],
        ]}
      />
    ),
  },
  {
    id: "mattes",
    title: "Mattes",
    content: (
      <Prose>
        <p>
          Every shot with a character is rendered twice: the lit scene, and a <Strong>matte pass</Strong> where every
          other object is flat black and the figure is flat colour per part. The matte is the paint mask and the
          outline used to track the figure.
        </p>
        <Still name="matte-parts" title="Render · part matte · painted through it (0:46)" />
        <Still name="matte-per-figure" title="Several figures: one matte per figure, the others drawn black">
          So overlaps stay right — a dancer behind him is never painted over him. When copies stand inside his body
          (the moment they step out of him), his own matte is empty and the all-figures matte is used.
        </Still>
        <Still name="matte-foreground" title="A foreground matte (throne + figure, white) puts words behind them" />
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 4. The 3D character                                                     */
/* ====================================================================== */

const characterSections: DocSection[] = [
  {
    id: "look",
    title: "Lock the look first",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>A face LoRA</Strong> trained locally on ~20 photos of the performer (captions describe content, never names). The photos stay private.</>,
            <><Strong>An art LoRA</Strong> trained on the painter's own paintings — the style of every pass.</>,
            <><Strong>A character sheet</Strong> painted with both: front, angles, wardrobe. One written character line, repeated word for word in every prompt.</>,
          ]}
        />
        <Still name="character-sheet" title="The character sheet (face LoRA + art LoRA)" />
      </Prose>
    ),
  },
  {
    id: "body",
    title: "The body: one parametric surface",
    content: (
      <Prose>
        <p>
          The body is signed-distance primitives (tapered capsules for limbs, ellipsoid sections for the ribcage)
          joined with a smooth union and meshed with marching cubes — one continuous surface. It is painted over, so
          it only needs proportion and pose.
        </p>
        <Callout tone="warn" title="Faces from primitives look like puppets">
          A face stitched from ellipsoids never reads as a real face — and SDXL turned the blank head into masks,
          hoods and bald heads. Sculpt the head instead.
        </Callout>
      </Prose>
    ),
  },
  {
    id: "head",
    title: "The head: sculpted from a portrait",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>A simple portrait</Strong> of the character (face LoRA ~0.9, front-facing, even light, plain background).</>,
            <><Strong>Image → mesh</Strong> with Hunyuan3D-2mini in ComfyUI (~2.5 min on 8 GB): a continuous sculpted bust — face, hair, neck, shoulders.</>,
            <><Strong>Texture by projection</Strong> onto the front, aligned on landmarks (crown + nose tip); sides fall to the hair / robe colour.</>,
            <><Strong>Into a distance field</Strong> (~1.5 mm grid with colour), cleaned of thin fragments.</>,
            <><Strong>Smooth-union with the body</Strong> just under where the sculpt ends; meshed at three densities, finest at the face.</>,
          ]}
        />
        <Still name="wf-image-to-mesh" title="ComfyUI: image → mesh (Hunyuan3D-2mini)" />
        <Still name="bust-views" title="The sculpted, textured bust" />
        <Still name="figure-union" title="Bust joined to the parametric body" />
        <Still name="figure-stages" title="On the throne: 3D figure · matte · painted" />
      </Prose>
    ),
  },
  {
    id: "rig",
    title: "The rig",
    content: (
      <Bullets
        items={[
          <><Strong>Joints:</Strong> a pelvis root (moves and turns in the scene), a waist and a neck pivot, and two-bone IK for arms and legs with elbow / knee poles.</>,
          <><Strong>Targets in scene space:</Strong> hands and feet go to spots in the scene, so a planted foot stays planted while the body moves.</>,
          <><Strong>Copies are cheap:</Strong> the same figure can be built several times (backup dancers, attendants), each posed by its own motion.</>,
        ]}
      />
    ),
  },
];

/* ====================================================================== */
/* 5. Motion and choreography                                              */
/* ====================================================================== */

const motionSections: DocSection[] = [
  {
    id: "code",
    title: "Motion is code",
    summary: "Every pose is a function of song time, so a move can be re-timed and re-rendered in minutes.",
    content: (
      <Bullets
        items={[
          <><Strong>Poses in the dancer's own frame</Strong> — feet at 0, facing forward, his right to +x — placed in the scene at a spot and a turn. The same pose works anywhere, for any copy.</>,
          <><Strong>Keyed on the beat grid,</Strong> blended with smooth steps between keys; procedural layers (sway, groove, breath) on top.</>,
          <><Strong>Approve on the mannequin</Strong> with the music — minutes per render — before any painting.</>,
          <><Strong>Check the numbers,</Strong> not only the picture: print pelvis and ankle positions over a move. A foot 0.7 m ahead of the hips reads as a lunge, whatever the intent.</>,
        ]}
      />
    ),
  },
  {
    id: "poses",
    title: "Finding poses",
    content: (
      <Prose>
        <p>
          A <Strong>pose gallery</Strong> is a motion that holds one pose per 0.2 s, each with its own camera — ten
          candidates rendered in one go for the artist to pick from (here: b-boy poses by the throne; 6 became the
          lunge on "I'm in trouble", 5 the kneel on "trouble").
        </p>
        <Still name="pose-gallery" title="A pose gallery: b-boy poses by the throne, low camera" />
      </Prose>
    ),
  },
  {
    id: "dances",
    title: "Dances that read",
    content: (
      <Table
        head={["Move", "How it's built"]}
        rows={[
          ["Seated dance", "Torso and head about waist and neck, IK arms on the beat (hands to head on \"oh no\", a finger wag at one swing per beat)"],
          ["Fall + windmills", "The pelvis on a path off the throne, the body inverted, legs on IK circles, a freeze on the landing"],
          ["Moonwalk → skips → running man", "Travel as the integral of an eased speed; planted feet pinned to the step; a toe-pinned foot and a sliding flat foot swapping heels on the beat; arms coordinated with the feet"],
          ["Catwalk", "Feet on a two-beat cycle, planted to 62 % of it, landing across the centre line; hips snapped to the standing leg (sine^0.45, not a lazy sine) with a drop on each step, shoulders countering; gestures on beats; both hands on the hips at the end"],
        ]}
      />
    ),
  },
  {
    id: "twirl",
    title: "A real twirl",
    content: (
      <Prose>
        <p>A travelling chaîné turn worked into the walk's first steps, so the walk never breaks:</p>
        <Steps
          items={[
            <>The left foot lands on the beat; he <Strong>pivots on its ball</Strong> (the toe turns with him).</>,
            <>The right leg sweeps round the outside and plants on the half beat; he finishes the turn on it while the left is drawn up to the knee (<Strong>passé</Strong>).</>,
            <>The <Strong>hips travel over the pivot foot</Strong> — not on at walking speed (that was the bug: the planted foot ended up far ahead and it read as a lunge).</>,
            <>Arms open to prepare, pull in to spin, flourish out; he rises onto the ball; the head <Strong>spots</Strong> — holds, then whips round ahead of the body.</>,
            <>The left swings through into its next step on the beat.</>,
          ]}
        />
        <Clip name="twirl" title="Trouble 0:50–0:52 — the twirl, painted" />
      </Prose>
    ),
  },
  {
    id: "chorus",
    title: "Many of him: the thousand-hands chorus",
    content: (
      <Bullets
        items={[
          <><Strong>Hidden start:</Strong> four copies begin inside him, hands in prayer, blocked by his body; they step out into a line ahead, then every arm opens.</>,
          <><Strong>Shapes, not up and down:</Strong> a new asymmetric shape every two beats (fan, slash, halo, X, pillar, wings), each copy a fraction of a beat behind the one before — a ripple down the line.</>,
          <><Strong>Whole bodies:</Strong> per shape and copy the torso leans and twists; one foot stays planted all shot, the other steps out with each shape and the hips sink over the stance.</>,
          <><Strong>Patterns at the sides:</Strong> two more hop out from behind him onto the lower step, kneel facing the line and mirror each other a beat after it.</>,
          <><Strong>Camera:</Strong> locked, dead centre on the runway, a slow lens zoom.</>,
        ]}
      />
    ),
  },
];

/* ====================================================================== */
/* 6. Staging and light                                                    */
/* ====================================================================== */

const stagingSections: DocSection[] = [
  {
    id: "overview",
    title: "Staging in 3D",
    content: (
      <Prose>
        <p>
          Props, extra performers, show light, fire and type are built in the scene and driven by song time — exact,
          repeatable, and painted over like everything else.
        </p>
        <Clip name="catwalk-staging" title="Trouble 0:50–0:58 — the catwalk before and after staging">
          The same walk and camera. Left: the mannequin pass. Right: the twirl, attendants with offerings, bouquets
          bursting into a halo of flowers, mask braziers, falling letters and concert light.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "attendants",
    title: "Attendants and props",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Kneelers with offerings</Strong> — a skull, a porcelain mask like the throne's, a skull with a black candle — lift them on every other beat; their chests turn to follow him.</>,
            <><Strong>Throwers time their throws to him:</Strong> on the beat when he's 1.6 m short of them; the bouquet arcs to land just ahead of him.</>,
            <><Strong>Props ride the hand targets</Strong> (an offering sits between both hands), so they move exactly with the pose.</>,
            <><Strong>Bouquets burst</Strong> near the top of the arc: the wrap falls, 13 flowers each fly out, slow, drift up and gather into a turning <Strong>halo round him</Strong> that follows him and keeps circling the dancers — tumbling, glowing faintly, pulsing on the beat.</>,
          ]}
        />
        <Callout tone="warn" title="Mind the camera's path">
          The orbit passed straight through a thrower standing on it, and flowers drifting near the lens blow out
          huge. Keep everything clear of the camera path and the halo tight.
        </Callout>
      </Prose>
    ),
  },
  {
    id: "concert",
    title: "Concert light",
    content: (
      <Prose>
        <p>One cue function of song time drives the whole rig:</p>
        <Table
          head={["Cue", "What", "When"]}
          rows={[
            ["House", "Key light, fill, window shafts and dust dim to 10 %", "Over 1.6 s as he walks out"],
            ["Follow spot", "A narrow white spot from the rig straight down on him, casting the shadow", "Up with the house going down"],
            ["Strobe", "The spot flashes on every eighth note, sharp decay", "From the second step on"],
            ["Washes", "Four coloured spots over the runway, each changing colour every beat, pulsing", "As the house goes down"],
            ["Beams", "Eight additive cones from the rig, sweeping and changing colour on the beat", "Same"],
            ["Background", "The painted panorama on a sphere so it can be tinted: a new colour every bar, pulsing on the beat", "Same"],
          ]}
        />
        <p>The show carries on into the next shot, so the cut doesn't jump back to house light.</p>
      </Prose>
    ),
  },
  {
    id: "fire",
    title: "Fire that lights the room",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Braziers on the runway's posts:</Strong> an iron bowl ringed with small porcelain masks.</>,
            <><Strong>The flame is a volume,</Strong> ray-marched inside a box sitting in the bowl (30 steps): a wide root narrowing upward, split into tongues of different heights, hotter at the core.</>,
            <><Strong>The words' displacement, in 3D:</Strong> the same flowing noise warps it, growing with height so the root holds and the tips lick and tear; ghost holes thin it higher up.</>,
            <><Strong>Real light:</Strong> a warm point light in each, flickering with incommensurate wobbles over the stone, the masks and the dancers.</>,
          ]}
        />
        <Callout tone="warn" title="What didn't work">
          Camera-facing flame sheets looked flat, too bright, and floated above the bowl. One volume rooted in the
          coals, smaller and dimmer, did.
        </Callout>
      </Prose>
    ),
  },
  {
    id: "type",
    title: "3D type in the set",
    content: (
      <Bullets
        items={[
          <><Strong>The brand font, traced:</Strong> each letter rendered big, outline and holes traced with OpenCV, extruded into a solid block — no font tooling needed.</>,
          <><Strong>Placed like set dressing:</Strong> stage left, up toward the throne, facing the runway; 5.6 m tall, tight spacing; each letter drops 10 m and slams down on its beat.</>,
          <><Strong>Readable in the dark:</Strong> black lacquer (the show's colours slide over it) and two spots in front; a crimson glow plus coloured washes turned it pink.</>,
          <><Strong>Framed by the lens</Strong> swelling as the camera swings past the word.</>,
        ]}
      />
    ),
  },
  {
    id: "heavy",
    title: "Rendering heavy scenes",
    content: (
      <Bullets
        items={[
          <><Strong>Test stills first</Strong> at the frames that matter (the twirl, the burst, the widest lens), then a short frame range, then the shot.</>,
          <><Strong>Seven figures + lights:</Strong> render alone with two workers — four timed out.</>,
          <><Strong>Every render picks its own free port</Strong> (never another app's), so renders can run side by side.</>,
        ]}
      />
    ),
  },
];

/* ====================================================================== */
/* 7. Painting the performer                                               */
/* ====================================================================== */

const paintingSections: DocSection[] = [
  {
    id: "overview",
    title: "From mannequin to painted performer",
    content: (
      <Flow
        steps={[
          ["Render", "The shot + its matte, every frame"],
          ["Keyframes", "Paint the figure on chosen frames: crop, inpaint, put back"],
          ["QC", "Tile every key; repaint only the failures"],
          ["In-betweens", "Carry the painted keys along the 3D render's optical flow"],
        ]}
      />
    ),
  },
  {
    id: "keyframes",
    title: "Painting a keyframe",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>Crop around the figure</Strong> and enlarge it so the face is big in what SDXL paints (a face ~130 px wide comes out soft; ~2.7× bigger comes out sharp).</>,
            <><Strong>Fit the crop to each frame</Strong> from the matte: wherever the figure is, painted as large as SDXL allows (≤ 1.6 MP).</>,
            <><Strong>One inpaint pass</Strong> through the mask with two LoRAs — face 0.9, art 0.25 — the same seed and prompt on every key.</>,
            <><Strong>Put it back</Strong> into the frame through the mask, between the letterbox bars.</>,
          ]}
        />
        <Still name="wf-character-paint" title="ComfyUI: the character paint (SDXL inpaint, two LoRAs)">
          LoRA 1 = the face LoRA at 0.9, LoRA 2 = the art LoRA at 0.25, noise (denoise) 0.52, fixed seed. Prompt:
          "kysr kyserart, dark baroque oil painting, a tall lean man with a long narrow face, high cheekbones, long
          straight dark brown hair parted in the middle, clean shaven, a long dark brown robe, <em>[the action]</em>,
          … in focus, defined features". The image and mask come from the crop.
        </Still>
      </Prose>
    ),
  },
  {
    id: "noise",
    title: "How much noise",
    summary: "The single most important setting.",
    content: (
      <Table
        head={["Noise", "When", "What happens"]}
        rows={[
          ["0.65", "Painting over a blank / primitive head", "Enough to invent a face — but a third of frames fail (masks, hoods, bald heads)"],
          ["0.52", "Sculpted head; arms and body in motion", "Follows the 3D pose, faces hold"],
          ["0.40", "Fast spins where the robe reads as skin", "Keeps the 3D colours"],
          ["0.25", "A light style pass over a whole frame", "Painterly but faithful"],
        ]}
      />
    ),
  },
  {
    id: "prompts",
    title: "Prompt words that mattered",
    content: (
      <Bullets
        items={[
          <><Strong>"in focus, defined features"</Strong> in the prompt and <Strong>"blurry, out of focus, depth of field, bokeh"</Strong> in the negative, for sharp faces.</>,
          <><Strong>"torch, flame, fire, candle, glowing orb"</Strong> in the negative when bright 3D hands were painted as torches.</>,
          <><Strong>"shirtless, bare chest"</Strong> in the negative when lit robe colours read as skin.</>,
          <><Strong>Describe the action</Strong> ("strutting down a stone runway with catwalk swagger, dynamic full body pose").</>,
          <><Strong>Match the negative to the shot:</Strong> drop "back view" for a camera that ends behind him (add "seen from behind, the back of his head"), and "hands on hips" for a pose with his hands on his hips.</>,
        ]}
      />
    ),
  },
  {
    id: "density",
    title: "How many keys",
    content: (
      <Prose>
        <Bullets
          items={[
            <>About <Strong>one key every 10 frames</Strong> when the motion is slow; <Strong>every 3–4</Strong> through fast moves (a fall, a spin) so the paint follows the limbs.</>,
            <>~22–26 s a key on an 8 GB GPU: a 10 s shot at every 4 frames is ~75 keys, ~30 min.</>,
          ]}
        />
        <Clip name="breakdance" title="Trouble 0:20–0:26 — the fall and windmills, mannequin → painted">
          Fast moves need dense keys; a second that ghosted (0:22–0:23) went back to its earlier painted frames, and
          0:23–0:26 was smoothed along the flow.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "qc",
    title: "QC and repaints",
    content: (
      <Prose>
        <p>
          Tile every key on one sheet with its frame number, framed on the figure. Repaint only the failures (no face,
          a porcelain mask for a face, torches, nudity) with the same workflow and a new seed; try a few seeds on a
          stubborn key and keep the best. Neighbouring keys that differ a lot ghost when blended: repaint one to
          match, or drop it and let its neighbours carry the stretch.
        </p>
        <Still name="qc-sheet" title="A QC sheet: his keys across the catwalk, framed on him" />
      </Prose>
    ),
  },
  {
    id: "inbetweens",
    title: "In-betweens",
    content: (
      <Prose>
        <p>
          Frames between keys are made by warping the two neighbouring painted keys onto that frame along the
          <Strong> 3D render's optical flow</Strong>, blended by time and by how well each explains the frame. The
          paint moves exactly as the 3D moves, without flicker.
        </p>
      </Prose>
    ),
  },
  {
    id: "several",
    title: "Several figures in one shot",
    content: (
      <Prose>
        <p>
          Paint in layers, so every frame ends up with everyone painted and nothing flickers between keys:
        </p>
        <Steps
          items={[
            <><Strong>A matte per figure</Strong> (the others black).</>,
            <><Strong>The extras first, cheaply:</Strong> keys every 8 frames, a small paint (~0.6 MP), no face LoRA, skipped where they're off-screen — each figure's pass painting over the last.</>,
            <><Strong>Carry that layer</Strong> to every frame along the flow.</>,
            <><Strong>The lead on top</Strong> at full quality (face LoRA, keys every 4), then carry again.</>,
          ]}
        />
        <p>
          The extras don't need the performer's face: backup dancers seen from behind are robed, long-haired echoes
          from the prompt alone; the attendants got their own look — chaotic acolytes with cracked porcelain faces and
          tattered crimson robes, each on its own seed.
        </p>
        <Still name="character-pass-test" title="Test keys before the run: mannequin | painted, front and back views" />
        <Clip name="catwalk-painted" title="Trouble 0:50–0:58 — staged 3D → character pass">
          Him: face LoRA, keys every 4 frames. The acolytes: art LoRA 0.6 at noise 0.6, keys every 8.
        </Clip>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 8. Art passes, transitions and words                                    */
/* ====================================================================== */

const effectsSections: DocSection[] = [
  {
    id: "style-pass",
    title: "Art passes over a whole shot",
    content: (
      <Prose>
        <Table
          head={["Pass", "How", "Result"]}
          rows={[
            ["Light paint", "Whole-frame art-LoRA keys every ~8–25 frames (noise 0.18–0.3, LoRA 0.5–0.7), carried along the flow", "A painterly shot that stays steady"],
            ["Ramp", "Strength rising toward a cut and falling after it; or fading down through a shot (0.3 → 0.22 → 0.18)", "A painted bloom; the light change eased in"],
            ["Beat-pulsed", "Keys on beats and half beats, noise higher on the beat (0.34 / 0.20)", "The painting breathes with the music"],
            ["Boiling redraw", "Every frame painted on its own with its own seed (noise ~0.3–0.5, LoRA 0.7–1.0)", "A deliberately crawling painting — ~2 h for 12 s; test 1–3 s first"],
          ]}
        />
        <Callout title="Whole frames, no oval">
          Painting a crop around the figure left a soft oval where the crop met the frame. For a style pass, paint the
          whole frame (no crop, no mask) and fade it in over half a second before the cut.
        </Callout>
        <Still name="wf-art-pass" title="ComfyUI: the art pass (SDXL img2img, art LoRA)">
          Art LoRA 0.7, noise 0.3, one fixed seed for the whole shot; the prompt describes the shot in the art style.
        </Still>
        <Clip name="push-in-art-pass" title="Trouble 0:11–0:14 — before / after the art pass">
          Left: character-painted. Right: art LoRA 0.7, noise 0.3, a key every 8 frames, in-betweens along the flow.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "transitions",
    title: "AI transitions between shots",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>Paint a chain of keys</Strong> from the real frames on each side (so the camera motion continues), cross-blended and strength rising into the cut and falling after it, prompted for what the scene becomes (dust, smoke), the character in the negative.</>,
            <><Strong>FILM</Strong> interpolates between the keys (×6–8) for a smooth morph.</>,
            <><Strong>Optionally redraw every frame</Strong> of it with a ramping art LoRA.</>,
          ]}
        />
        <Still name="wf-film" title="ComfyUI: FILM frame interpolation" />
        <Clip name="dust-transition" title="Trouble 0:08–0:13 — the overlook turns to dust into the push-in" />
        <Callout tone="warn" title="What went wrong">
          <Bullets
            items={[
              <>Peaking the strength on frames that fade to black invents images (giant faces). Peak just before and after the fade.</>,
              <>LTX first/last-frame in-betweens hard-cut when the two ends differ a lot; FILM over a key chain morphs.</>,
              <>When the shot after a transition changes, repaint the transition's second half from the new frames.</>,
            ]}
          />
        </Callout>
      </Prose>
    ),
  },
  {
    id: "words",
    title: "Words: a ghost-text pass",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Set in the brand font,</Strong> flat — no extruded block, rim or shadow (the 3D-block look read as clip art). Black where drawn, or a washed-out crimson for shouted words.</>,
            <><Strong>Ghostly, not transparent:</Strong> flowing fractal-noise displacement kicked on every beat; the same noise thins the letters into see-through holes; a fading trail; it melts apart as it leaves.</>,
            <><Strong>On the sung word,</Strong> at its confirmed time; it turns slightly in perspective and leaves on its own fade (HELP! slower).</>,
            <><Strong>Behind things:</Strong> multiplied by the 3D foreground matte, so it sits behind the throne and the dancer.</>,
            <><Strong>A pass over the base cut</Strong> (<Code>text_cues.py</Code> + a cue list), so words change without rebuilding shots.</>,
          ]}
        />
        <Clip name="ghost-words" title="Trouble 0:24–0:26 — SLOW DOWN, staggered, laid behind the throne">
          Left: the base cut. Right: the word pass.
        </Clip>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 9. Lip-sync                                                             */
/* ====================================================================== */

const lipSyncSections: DocSection[] = [
  {
    id: "ltx",
    title: "Making a singing clip (LTX-2.3)",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>Inputs:</Strong> a still of the singer, face large (352×640 or 640×352), the vocal stem, the song time and length. The audio is fixed; the video is generated against it.</>,
            <><Strong>The prompt is the key:</Strong> spell out the real words in quotes ("I'm in trouble") and the mouth — "opening wide on every long note and closing between the words, jaw, lips and tongue moving in time". A generic "he sings" left the mouth shut.</>,
            <><Strong>Frames</Strong> = seconds × 24 + 1; ~3.5 min per 5 s. One at a time — two at once ran the machine out of memory.</>,
            <><Strong>Check:</Strong> a mouth contact sheet, then the song under the clip to judge the sync by ear; a shut-mouth take is rerolled with a new seed.</>,
          ]}
        />
        <Still name="wf-lipsync" title="ComfyUI: LTX-2.3 lip-sync (image + audio → video, GGUF on 8 GB)" />
      </Prose>
    ),
  },
  {
    id: "into-shot",
    title: "Into a 3D shot",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Paste the whole head,</Strong> not the mouth: a pasted mouth looked stuck on; the head moves as one.</>,
            <><Strong>Lock the model's drift:</Strong> align each LTX frame to the shot (ECC image registration) so its slow zoom doesn't show.</>,
            <><Strong>Then the art pass</Strong> over the whole shot, so the pasted head and the painting match.</>,
            <>Cut between angles of the same lip-synced head; never cover a sung line with B-roll.</>,
          ]}
        />
        <Clip name="lunge-lip-sync" title={'Trouble 0:36–0:39 — "I\'m in trouble"'}>
          The 3D lunge → the character paint → the LTX-2.3 head pasted in with the art pass over it → the final frame
          with the ghost words on the line.
        </Clip>
      </Prose>
    ),
  },
  {
    id: "overlay",
    title: "A singer as an overlay",
    content: (
      <Prose>
        <p>
          A painted still → LTX-2.3 → an art pass on the clip → the background keyed to alpha → placed full height at
          the side of the frame, solid where the face is, transparent around it; mirrored on the other side for the
          answering line.
        </p>
        <Clip name="singing-face" title="Trouble 0:31–0:33 — the singing face">
          The painted still, the LTX-2.3 clip against the vocal, the art pass, and the singer in the shot.
        </Clip>
        <Callout title={`Status (${AS_OF})`}>
          Trouble's first 1:20 is cut with three lip-synced lines (two singing faces, "I'm in trouble", "trouble");
          the rest of the song is in production.
        </Callout>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* The space                                                               */
/* ====================================================================== */

export const aiVideoProductionSpace: DocSpace = {
  id: spaceId,
  title: "AI Video Production",
  description:
    "How we make music videos from a 3D stage, a sculpted 3D character and AI painting passes — the song and lyrics, the stage, the character, choreography, staging and concert light, painting, art passes and words, lip-sync — with clips, sheets and ComfyUI workflows from a real production.",
  href: `/spaces/${spaceId}`,
  cardIcon: "mdi:movie-open-play-outline",
  docs: [
    createDoc(
      "vp-pipeline",
      "The Pipeline",
      "The whole process at a glance, one shot through every pass, the stack, the working rules and the edit.",
      "The Production Pipeline",
      "How a song becomes a painted 3D music video, and the rules that keep it on track.",
      "mdi:pipe",
      pipelineSections,
    ),
    createDoc(
      "vp-song",
      "Song & Lyrics",
      "The beat grid, lyrics as heard (corrected by ear), the reading and the screenplay.",
      "The Song and the Lyrics",
      "Everything starts from the song: its beat, its sections, and the words as they're actually sung.",
      "mdi:music-note-eighth",
      songSections,
    ),
    createDoc(
      "vp-3d-stage",
      "The 3D Stage",
      "A parametric set, a painted skybox and shells, light, every camera we used, and mattes.",
      "Building the 3D Stage",
      "The set in code, the layered painted backgrounds, how shots are lit and filmed, and the mattes behind every pass.",
      "mdi:cube-outline",
      stageSections,
    ),
    createDoc(
      "vp-character",
      "The 3D Character",
      "Face and art LoRAs, a character sheet, a bust sculpted from a portrait, a parametric body and the rig.",
      "The 3D Character",
      "From a face LoRA and a portrait to a rigged 3D stand-in the AI can paint over.",
      "mdi:human-handsup",
      characterSections,
    ),
    createDoc(
      "vp-motion",
      "Motion & Choreography",
      "Motion as code, pose galleries, the dances, a real twirl and a many-armed chorus.",
      "Motion and Choreography",
      "Every move keyed to the beat, built and approved on the mannequin before any paint.",
      "mdi:human-female-dance",
      motionSections,
    ),
    createDoc(
      "vp-staging",
      "Staging & Light",
      "Attendants and props, bursting flowers, concert light, volumetric fire and 3D type.",
      "Staging and Light",
      "Everything else on the stage, built in 3D and keyed to the song.",
      "mdi:spotlight-beam",
      stagingSections,
    ),
    createDoc(
      "vp-painting",
      "Painting the Performer",
      "Keyframes with the face and art LoRAs, noise, prompts, QC, in-betweens, and several figures at once.",
      "Painting the Performer",
      "Turning the 3D mannequin into the painted character, frame by frame, without flicker.",
      "mdi:brush-variant",
      paintingSections,
    ),
    createDoc(
      "vp-effects",
      "Art Passes, Transitions & Words",
      "Whole-frame style passes, AI transitions with FILM, and ghost words on the sung lines.",
      "Art Passes, Transitions and Words",
      "The art LoRA over whole shots, how shots melt into each other, and the words.",
      "mdi:auto-fix",
      effectsSections,
    ),
    createDoc(
      "vp-lip-sync",
      "Lip-Sync",
      "LTX-2.3 singing clips from a still and the vocal, pasted into 3D shots or placed as overlays.",
      "Lip-Sync",
      "Making a face sing the actual words, and putting it into the shot.",
      "mdi:microphone-variant",
      lipSyncSections,
    ),
  ],
};
