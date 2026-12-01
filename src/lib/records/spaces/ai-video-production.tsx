import type { ReactNode } from "react";
import type { DocRecord, DocSpace } from "@/lib/records/doc-types";
import type { DocSection } from "@/components/docs/DocumentationPage";

/*
 * AI video production — how we make music videos that mix a 3D stage, a
 * sculpted 3D character and AI painting passes (the World Music "Trouble"
 * video is the worked example). Source of truth for the tooling:
 * Production-studio-harness docs/STUDIO.md, EDITOR.md, WORKFLOWS.md,
 * COMFYUI.md and assets/generated/trouble/LOG.md. General process as of
 * 1 Dec 2026; update as the process changes.
 */

const spaceId = "ai-video-production";
const AS_OF = "1 Dec 2026";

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
          the <Strong>stage and the performance in 3D</Strong> (exact, repeatable, keyed to the music), then let AI
          do what it is good at: <Strong>paint</Strong>. The 3D decides <em>where</em> everything is; the painting
          decides <em>what it looks like</em>.
        </p>
        <Flow
          steps={[
            ["1. Song first", "Beat grid, sections, energy, lyrics as heard → a screenplay timed to the song"],
            ["2. 3D stage", "Parametric set + layered painted backgrounds + cameras"],
            ["3. 3D character", "Sculpted head on a parametric body, rigged, moving on the beat"],
            ["4. Painting passes", "Per-frame keyframes with a face LoRA + an art LoRA, in-betweens along the 3D motion"],
          ]}
        />
        <Flow
          steps={[
            ["5. Effects", "Art-LoRA passes, ramps, boiling redraws"],
            ["6. Transitions", "AI keyframes + FILM between shots"],
            ["7. Lip-sync", "Image + vocal → a singing clip (LTX-2.3)"],
            ["8. Edit", "An edit list on the song's sections → assembled with the song"],
          ]}
        />
      </Prose>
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
          ["Image + video AI", "ComfyUI (local, 8 GB GPU)", "SDXL inpaint / img2img with LoRAs, Hunyuan3D-2mini (image → mesh), LTX-2.3 (image → video, lip-sync), FILM (interpolation)"],
          ["LoRAs", "Trained locally (kohya)", "A face LoRA for the performer's likeness, an art LoRA for the painter's style"],
          ["Glue", "Python + Node scripts", "Crops, masks, keyframe painting, optical-flow propagation, assembly"],
          ["Editor", "Studio editor (:3200)", "Runs workflows, files outputs with a record of how each was made"],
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
          <><Strong>One change at a time.</Strong> Change one setting, look, then the next. Two changes at once and you can't tell which helped.</>,
          <><Strong>Test before you spend.</Strong> A still, then a few frames, then 1–3 seconds, before any long run. Full per-frame passes cost hours.</>,
          <><Strong>Mannequin first, paint last.</Strong> Approve the motion and camera on the bare 3D with the music, then paint.</>,
          <><Strong>Everything on the beat.</Strong> Moves, cuts, ramps and transitions are keyed to the song's beat grid (e.g. 94.74 BPM → a beat every 0.633 s).</>,
          <><Strong>Don't change the workflow to fix a failure.</Strong> If a few frames fail, repaint those frames the same way with a new seed. Changing the method for everything changes the look.</>,
          <><Strong>Keep every version.</Strong> Move replaced keys aside instead of deleting them; log every decision in the production's LOG.md.</>,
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
          The film is an <Strong>edit list</Strong> (JSON): song-time segments, each pointing at a source clip or an
          image sequence with an in-point. A script cuts each segment, scales it to 1920×1080 @ 30, optionally grades
          older footage down to match, joins them and lays the song under it with a fade out. Unshot shots stay in the
          list as graded <Strong>placeholders</Strong> in screenplay order; each new shot replaces one line and the
          whole video rebuilds in minutes.
        </p>
        <Callout title="Cut on the song">
          Cuts sit on section boundaries and bars (a bar at 94.74 BPM is 2.53 s). Watch for placeholder clips that
          fade to black at their own internal cuts: move in-points into the middle of a shot.
        </Callout>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 2. The 3D stage                                                         */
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
          theatre mask</Strong> (a seeded relief function), with procedural wood, porcelain and stone textures
          (bump-mapped, tileable noise). The courtroom is a stepped stone pedestal, wrecked balustrades, contorted
          asymmetric columns and scattered vessels whose bellies carry the same mask relief — background objects echo
          the hero object.
        </p>
        <Bullets
          items={[
            <><Strong>Design the hero first</Strong> on a black background from every angle, then the room around it.</>,
            <><Strong>Repeat the motif</Strong> (here: masks) on the props, so the world reads as one design.</>,
            <><Strong>Ruin by rule:</Strong> per-bay states (intact / damaged / collapsed), fallen drums, rubble — seeded, not hand-placed.</>,
          ]}
        />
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
            <><Strong>The skybox:</Strong> an equirectangular panorama (8192×4096) painted with SDXL in the art style — a giant ruined hall, darker overall, with breaks in the walls where light comes in <em>from the same side as the 3D key light</em>.</>,
            <><Strong>The shells:</Strong> ~10 open cylinders around the set at increasing radii (e.g. 36 → 135 m), each mapped with a painted RGBA layer (chains, near ruins, arches, far columns) mirrored around and feathered top and bottom, with plain haze layers between. The <Strong>nearest shell is close but sparse</Strong>, the farthest dense.</>,
            <><Strong>The floor fades out</Strong> (a radial alpha from ~14 to 55 m) so the modelled floor melts into the painted distance.</>,
          ]}
        />
        <Callout title="Why layers">
          A single panorama is flat: the camera moves and nothing parallaxes. Painted shells at different depths make
          pans and push-ins feel like a real space, at the cost of a few textured cylinders.
        </Callout>
      </Prose>
    ),
  },
  {
    id: "light",
    title: "Light and grade",
    content: (
      <Bullets
        items={[
          <><Strong>One key light = the window</Strong> in the painting: warm, hard, high, casting shadows; a faint rim; almost no fill or environment light, so dark sides stay near-black (baroque).</>,
          <><Strong>Cinema stack:</Strong> ambient occlusion, depth of field, bloom, light shafts, floating dust, film grain, a crushed-black grade and a letterbox.</>,
          <><Strong>A soft fill that travels with the camera</Strong> lifts faces in close-ups only.</>,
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
          ["Follow", "Position = the character's pelvis + an offset, averaged over the last ~0.45 s", "Following action (a fall, a dance): lags like an operator"],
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
          other object is flat black and the figure is flat colour per part (head, torso, arms, hands, legs, feet).
          The matte gives exact masks for painting and the outline used to track the figure.
        </p>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 3. The 3D character                                                     */
/* ====================================================================== */

const characterSections: DocSection[] = [
  {
    id: "look",
    title: "Lock the look first",
    content: (
      <Bullets
        items={[
          <><Strong>A face LoRA</Strong> trained on ~20 photos of the performer (captions describe content, never names).</>,
          <><Strong>A character sheet</Strong> painted with face LoRA + art LoRA: front, angles, wardrobe. One written character line, repeated word for word in every prompt.</>,
        ]}
      />
    ),
  },
  {
    id: "body",
    title: "The body: one parametric surface",
    content: (
      <Prose>
        <p>
          The body is built from signed-distance primitives (tapered capsules for limbs, ellipsoid sections for the
          ribcage) joined with a smooth union, then meshed with marching cubes — one continuous surface, no
          stuck-on parts. It is painted over, so it only needs proportion and pose, not detail.
        </p>
        <Callout tone="warn" title="Faces from primitives look like puppets">
          Stitching a face from ellipsoids and capsules (nose, brows, lips) never reads as a real face, however it is
          tuned — and SDXL turned the blank head into masks, hoods and bald heads. Sculpt the head instead.
        </Callout>
      </Prose>
    ),
  },
  {
    id: "head",
    title: "The head: sculpted from a portrait",
    content: (
      <Steps
        items={[
          <><Strong>A simple portrait</Strong> of the character: face LoRA ~0.9, front-facing, neutral, even light, plain background.</>,
          <><Strong>Image → mesh</Strong> with Hunyuan3D-2mini (ComfyUI, ~2.5 min on 8 GB): one continuous sculpted bust — face, hair, neck, shoulders.</>,
          <><Strong>Texture by projection:</Strong> project the portrait onto the front of the mesh, aligned on landmarks (crown + nose tip; outline fitting fails on soft backgrounds); backs and sides fall to the hair / robe colour; recolour the wardrobe to match.</>,
          <><Strong>Into a distance field:</Strong> sample the mesh into a signed distance + colour grid (~1.5 mm), clean thin fragments (morphological opening below the jaw).</>,
          <><Strong>Smooth-union with the body:</Strong> everything above the shoulders is only the sculpt; the body is cut a few cm under where the sculpt ends and blended in that band. Mesh the joined field at three densities (finest at the face).</>,
        ]}
      />
    ),
  },
  {
    id: "rig",
    title: "Rig and motion",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Joints:</Strong> a pelvis root (moves and turns in the scene), a waist and a neck pivot, and two-bone IK for arms and legs (shoulder→elbow→wrist, hip→knee→ankle) with an elbow / knee pole.</>,
            <><Strong>Targets in scene space:</Strong> hands and feet are placed on spots in the scene, so they stay planted on the floor while the body moves.</>,
            <><Strong>Motion tracks</Strong> are keyframed poses on the beat, eased between keys, plus procedural layers on top: a groove dip on every beat, a hip sway, a finger wag at one swing per beat.</>,
          ]}
        />
        <Callout title="Get approval on the mannequin">
          Render the bare 3D figure with the music (cheap, minutes) and iterate the moves there. In our case: a seated
          dance on the throne, a fall off it into breakdance windmills and a freeze, and a hip shake with one hand up.
        </Callout>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 4. Painting passes                                                      */
/* ====================================================================== */

const paintingSections: DocSection[] = [
  {
    id: "overview",
    title: "From mannequin to painted performer",
    content: (
      <Flow
        steps={[
          ["Render", "The shot with the 3D figure + its matte, every frame"],
          ["Keyframes", "Paint the figure on chosen frames (crop, inpaint, put back)"],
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
            <><Strong>Crop around the figure</Strong> and enlarge it so the face is big in what SDXL paints (a face ~130 px wide in the crop comes out soft; ~2.7× bigger comes out sharp).</>,
            <><Strong>Track the crop</Strong> to each frame: follow the camera with a still figure's outline (its width and top), and widen the box over wherever the moving figure reaches. For a figure that travels across the frame, fit the box to the figure in each frame.</>,
            <><Strong>One inpaint pass</Strong> through the figure's mask with two LoRAs: the face LoRA (~0.9) and the art LoRA (~0.25), the same seed and prompt on every key.</>,
            <><Strong>Put it back</Strong> into the full frame through the mask, between the letterbox bars.</>,
          ]}
        />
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
          ["0.65", "Painting over a blank / primitive head", "Enough to invent a face — but about a third of frames fail (masks, hoods, bald heads)"],
          ["0.52", "Sculpted head; arms and body in motion", "Follows the 3D pose (arms stay on the dance), faces hold"],
          ["0.40", "Fast spins where the robe reads as skin", "Keeps the 3D colours; looks closer to the mannequin"],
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
          <><Strong>"facing camera", "in focus"</Strong> in the prompt, and <Strong>"blurry, out of focus, depth of field, bokeh"</Strong> in the negative, for sharp faces (the face LoRA had learned photo softness).</>,
          <><Strong>"torch, flame, fire, candle, glowing orb"</Strong> in the negative when bright 3D hands at arm's length were painted as torches.</>,
          <><Strong>"shirtless, bare chest"</Strong> in the negative, and "fully clothed … long sleeves", when lit robe colours were read as skin.</>,
          <><Strong>Describe the action</Strong> for moving shots ("breakdancing on the steps … dynamic full body pose").</>,
        ]}
      />
    ),
  },
  {
    id: "density",
    title: "How many keys",
    content: (
      <Bullets
        items={[
          <>About <Strong>one key every 10 frames</Strong> when the motion is slow.</>,
          <><Strong>Every 3–4 frames</Strong> through fast moves (a fall, a spin, a shake), so the paint follows the limbs instead of smearing.</>,
          <>A 10–12 s shot is ~30–60 keys at ~22 s each on an 8 GB GPU.</>,
        ]}
      />
    ),
  },
  {
    id: "qc",
    title: "QC and repaints",
    content: (
      <Prose>
        <p>
          Tile every key on one sheet with its frame number, framed on the figure. Repaint only the failures (no face,
          wrong person, torches, nudity) with the same workflow and a new seed; try several seeds on a stubborn key.
          Neighbouring keys that differ a lot ghost when blended: repaint one to match, or drop it and let its
          neighbours carry the stretch.
        </p>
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
          paint moves exactly as the 3D moves, with no flicker. The fade-in and fade-out at a shot's ends reuse the
          nearest key, darkened with the original.
        </p>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 5. Art-LoRA effects and transitions                                     */
/* ====================================================================== */

const effectsSections: DocSection[] = [
  {
    id: "style-pass",
    title: "Style passes over a whole shot",
    content: (
      <Table
        head={["Pass", "How", "Result"]}
        rows={[
          ["Light paint", "Art LoRA keys every ~25 frames (noise 0.25, LoRA 0.5), carried along the optical flow", "A painterly shot that stays steady"],
          ["Ramp", "Per-key strength rising toward a cut and falling after it", "A painted bloom into a transition"],
          ["Boiling redraw", "Every frame painted on its own with its own seed", "A deliberately shifting, crawling painting"],
        ]}
      />
    ),
  },
  {
    id: "boiling",
    title: "The boiling redraw",
    content: (
      <Prose>
        <Bullets
          items={[
            <><Strong>Noise 0.5, art LoRA 1.0:</Strong> very heavy — the scene turns into a new painting every frame (figures and crowds appear in the dark).</>,
            <><Strong>Noise ~0.3, LoRA ~0.7:</Strong> closer to the original, still alive.</>,
            <>~17–20 s per 1344×768 frame: a 12 s shot is ~2 hours. <Strong>Test 1–3 seconds first</Strong>, and splice the test into the full video to judge it in context.</>,
          ]}
        />
      </Prose>
    ),
  },
  {
    id: "transitions",
    title: "Transitions between shots",
    content: (
      <Prose>
        <Steps
          items={[
            <><Strong>Paint a chain of keyframes</Strong> from the real frames at each moment (so camera motion continues), strength rising into the cut and falling after it, with a prompt for what the scene becomes (here: everything turning to dust) and the character in the negative.</>,
            <><Strong>FILM</Strong> interpolates between the keys (×8) for a smooth morph.</>,
            <><Strong>Optionally redraw every frame</Strong> of the transition with a ramping art LoRA for a boiling look.</>,
          ]}
        />
        <Callout tone="warn" title="What went wrong">
          <Bullets
            items={[
              <>Peaking the strength on frames that fade to black invents images (giant faces, robed figures). Peak just before and after the fade instead.</>,
              <>LTX first-frame/last-frame in-betweens hard-cut when the two ends differ a lot; FILM over a key chain morphs.</>,
              <>When the shot after a transition changes, repaint the transition's second half from the new frames, or the subject pops in.</>,
            ]}
          />
        </Callout>
      </Prose>
    ),
  },
];

/* ====================================================================== */
/* 6. Lip-sync                                                             */
/* ====================================================================== */

const lipSyncSections: DocSection[] = [
  {
    id: "before",
    title: "Before any lip-sync: the lyrics as heard",
    content: (
      <Prose>
        <p>
          Our songs mix languages within a line and are partly sung sounds. Transcribe each line (Whisper per line,
          several languages), then the artist corrects it by ear, syllable for syllable — never smoothed into
          sentences. Lip-sync and readings are built on the confirmed sounds. Measure the singing voice (pitch) to
          cast who sings; in Trouble the voice is high, so the porcelain masks sing and the man stays mostly silent.
        </p>
      </Prose>
    ),
  },
  {
    id: "ltx",
    title: "Making a singing clip (LTX-2.3)",
    content: (
      <Steps
        items={[
          <><Strong>Inputs:</Strong> a still of the singer (the face large: 352×640 or 640×352), the vocal stem, the song time and length of the shot. The audio is kept fixed; the video is generated against it.</>,
          <><Strong>The prompt is the key:</Strong> spell the singing out — the sung words in quotes, "mouth opening wide on every long note and closing between the words, jaw, lips and tongue moving in time". A generic "she sings" left the mouth shut.</>,
          <><Strong>Frames</Strong> = seconds × 24 + 1. ~3.5 min per 5 s once loaded.</>,
          <><Strong>Check:</Strong> a mouth-region contact sheet, then the song muxed under the clip to judge the sync by ear.</>,
        ]}
      />
    ),
  },
  {
    id: "compositing",
    title: "Putting it into a 3D shot",
    content: (
      <Prose>
        <p>
          Animate only a crop of the face or mask (a locked-off camera in the prompt), lock out the model's own camera
          drift against the background, then paste each frame into the shot through the 3D matte, scaled and moved
          with it. Cut between angles of the same lip-synced head; never cover a sung line with B-roll.
        </p>
        <Callout title={`Status (${AS_OF})`}>
          The method is proven on a test song; Trouble's lip-sync shots (the masks singing, a sung "on ho hell" in the
          dance) wait on the confirmed lyrics.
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
    "How we make music videos from a 3D stage, a sculpted 3D character and AI painting passes: the pipeline, the stage and backgrounds, the character and rig, the painting passes, art-LoRA effects and transitions, and lip-sync.",
  href: `/spaces/${spaceId}`,
  cardIcon: "mdi:movie-open-play-outline",
  docs: [
    createDoc(
      "vp-pipeline",
      "The Pipeline",
      "The whole process at a glance: song first, 3D stage, 3D character, painting passes, effects, transitions, lip-sync, edit.",
      "The Production Pipeline",
      "How a song becomes a painted 3D music video, and the rules that keep it on track.",
      "mdi:pipe",
      pipelineSections,
    ),
    createDoc(
      "vp-3d-stage",
      "The 3D Stage",
      "A parametric set, an AI-painted skybox and layered painted shells, light, cameras and mattes.",
      "Building the 3D Stage",
      "The set in code, the layered painted backgrounds that give it depth, and how shots are lit and filmed.",
      "mdi:cube-outline",
      stageSections,
    ),
    createDoc(
      "vp-character",
      "The 3D Character",
      "A sculpted head from a portrait, joined to a parametric body, rigged and moving on the beat.",
      "The 3D Character",
      "From a face LoRA and a portrait to a dancing 3D stand-in the AI can paint over.",
      "mdi:human-handsup",
      characterSections,
    ),
    createDoc(
      "vp-painting",
      "Painting Passes",
      "Mannequin → keyframes with the face and art LoRAs → QC → in-betweens along the 3D motion.",
      "Painting the Performer",
      "Turning the 3D mannequin into the painted character, frame by frame, without flicker.",
      "mdi:brush-variant",
      paintingSections,
    ),
    createDoc(
      "vp-effects",
      "Art-LoRA Effects & Transitions",
      "Light style passes, ramps, boiling per-frame redraws, and AI transitions between shots.",
      "Effects and Transitions",
      "The art LoRA as an effect: how strong, how often, and how shots melt into each other.",
      "mdi:auto-fix",
      effectsSections,
    ),
    createDoc(
      "vp-lip-sync",
      "Lip-Sync",
      "Lyrics as heard, LTX-2.3 singing clips, and compositing them into a 3D shot.",
      "Lip-Sync",
      "Making a face or a mask sing the actual song, and putting it into the shot.",
      "mdi:microphone-variant",
      lipSyncSections,
    ),
  ],
};
