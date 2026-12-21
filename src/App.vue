<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import logo from "./assets/logo.webp";

const modules = import.meta.glob<string>("./assets/gallery/*.{webp,jpg,jpeg,png}", {
  eager: true,
  query: "?url",
  import: "default",
});
const photos = Object.keys(modules)
  .sort()
  .map((key) => modules[key]);

const dialog = ref<HTMLDialogElement | null>(null);
const current = ref("");
function open(src: string) {
  current.value = src;
  dialog.value?.showModal();
}

const galleryEl = ref<HTMLElement | null>(null);
const showImages = ref(false);
let observer: IntersectionObserver | undefined;

onMounted(() => {
  if (!galleryEl.value) return;
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        showImages.value = true;
        observer.disconnect();
      }
    },
    { rootMargin: "200px" },
  );
  observer.observe(galleryEl.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <header class="wrap">
    <img :src="logo" width="960" height="336" alt="Archidiocèse de Los Santos" />
  </header>

  <main class="wrap letter">
    <h1>Merci pour ces années de RP !</h1>

    <article>
      <p class="lead">
        Chers amis, l'aventure de l'Archidiocèse de Los Santos sur GTA World s'achève, ce 20
        décembre 2026.
      </p>
      <p>
        Il n'y a plus aucun doute (cette fois-ci) que cette aventure sur GTA World prendra
        définitivement fin ce soir, sans avenir ni même sur GTA VI. Tolkien dirait que
        <em>le temps du RP écrit sur GTA est révolu, celui des vocaux s'ouvre</em>. Alors,
        laissons-leurs la place. Nous trouverons la nôtre autre part : il n'y a pas mort d'homme.
      </p>
      <p>
        Je retiendrai de ces 5 ans
        <em>(et oui, l'archidiocèse existe depuis les débuts du serveur !)</em>
        ces moments où les églises étaient bondées de joueurs et que chacun jouait son jeu. Un spam
        d'interactions qui n'était pas toujours simple à gérer ; il avait pourtant le mérite d'être
        gratifiant. Et sans gommer les temps difficiles : par grâce, vous étiez présents, et c'était
        une chance, de pouvoir apprécier les scènes même lorsque nous n'étions que 3 ou 5 à
        participer. L'Archidiocèse a toujours eu cette chance d'avoir quelques personnes qui
        continuaient à graviter autour de ce qu'il propose : merci à vous !
      </p>
      <p>
        Au fil des années, le projet n'a fait que s'améliorer, ajouter ce qui lui manquait et
        tenter, au mieux qu'il le pouvait, de partager son contexte et d'être orienté vers le
        communautaire. C'est, du moins, ce que j'ai toujours essayé de faire : jouer avec tout le
        monde, et participer à enrichir l'immersion du serveur. C'est ce que nous faisions avec la
        charité / les projets pour les personnages pauvres, et avec les nouvelles aumôneries dans
        les factions légales.
      </p>
      <p>
        Il y a aussi ces hauts et ces bas, ces trolls, ces radicaux et ces intolérants qui ont pu
        confondre le jeu et la réalité, et cacher derrière leur RP la haine (criminelle et à la
        limite de l'apologie du terrorisme : pour un jeu... !) qu'ils peuvent ressentir IRL à
        l'égard du christianisme et des religions, mais ma fierté restera d'avoir conservé un jeu
        qui soit le plus respectueux de tous, et tout particulièrement des vrais catholiques. Loin
        des exagérations et des trolls : j'ai tenté d'être le plus fidèle possible à ce que
        représente l'Église catholique, ses traditions et son enseignement.
      </p>
      <p>
        Et, bien sûr, je ne pourrai pas oublier les personnes qui se sont investis en interne dans
        le projet. Chaque passage lui a apporté un nouveau souffle, et nous a permis d'aller plus
        loin dans ce que nous pouvions proposer comme jeu (les événements, le refuge, ...). Alors,
        un grand merci à tous. Je ne vais pas vous citer, parce que je risque d'en oublier et je ne
        me rappelle pas de tous les noms de personnages depuis 2021. En tout caas, on vous compte
        sur les doigts des mains, alors, vous vous reconnaîtrez. Bravo à vous, pour ce que vous avez
        construit, et en espérant que cela aura contribué à l'histoire/au contexte que vous vouliez
        construire avec vos personnages ♥
      </p>
      <p>
        Un joyeux et béni Noël à tous, en avance, et que cette année 2027 soit heureuse pour vous et
        pleine de grâce !
      </p>
      <p class="sign">Pax vobiscum 🙏</p>
      <p style="font-weight: 600"><em>Amicalement, Nairolf.</em></p>
    </article>
  </main>

  <section v-if="photos.length" ref="galleryEl" class="gallery">
    <div class="wrap">
      <h2>2021-2026 en images</h2>
      <div class="grid">
        <button v-for="(src, i) in photos" :key="src" type="button" @click="open(src)">
          <img
            v-if="showImages"
            :src="src"
            :alt="`Souvenir ${i + 1} sur ${photos.length}`"
            loading="lazy"
            decoding="async"
          />
        </button>
      </div>
    </div>
  </section>

  <dialog ref="dialog" @click="dialog?.close()">
    <img :src="current" alt="" />
  </dialog>

  <footer class="wrap">
    <span>Archidiocèse de Los Santos, 2021–2026</span>

    <a href="https://discord.gg/CXVKwfP6cs" target="_blank" rel="noreferrer">
      <svg
        width="71"
        height="55"
        viewBox="0 9 71 55"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        focusable="false"
      >
        <path
          d="M60.1045 13.8978C55.5792 11.8214 50.7265 10.2916 45.6527 9.41542C45.5603 9.39851 45.468 9.44077 45.4204 9.52529C44.7963 10.6353 44.105 12.0834 43.6209 13.2216C38.1637 12.4046 32.7345 12.4046 27.3892 13.2216C26.905 12.0581 26.1886 10.6353 25.5617 9.52529C25.5141 9.44359 25.4218 9.40133 25.3294 9.41542C20.2584 10.2888 15.4057 11.8186 10.8776 13.8978C10.8384 13.9147 10.8048 13.9429 10.7825 13.9795C1.57795 27.7309 -0.943561 41.1443 0.293408 54.3914C0.299005 54.4562 0.335386 54.5182 0.385761 54.5576C6.45866 59.0174 12.3413 61.7249 18.1147 63.5195C18.2071 63.5477 18.305 63.5139 18.3638 63.4378C19.7295 61.5728 20.9469 59.6063 21.9907 57.5383C22.0523 57.4172 21.9935 57.2735 21.8676 57.2256C19.9366 56.4931 18.0979 55.6 16.3292 54.5858C16.1893 54.5041 16.1781 54.304 16.3068 54.2082C16.679 53.9293 17.0513 53.6391 17.4067 53.3461C17.471 53.2926 17.5606 53.2813 17.6362 53.3151C29.2558 58.6202 41.8354 58.6202 53.3179 53.3151C53.3935 53.2785 53.4831 53.2898 53.5502 53.3433C53.9057 53.6363 54.2779 53.9293 54.6529 54.2082C54.7816 54.304 54.7732 54.5041 54.6333 54.5858C52.8646 55.6197 51.0259 56.4931 49.0921 57.2228C48.9662 57.2707 48.9102 57.4172 48.9718 57.5383C50.038 59.6034 51.2554 61.5699 52.5959 63.435C52.6519 63.5139 52.7526 63.5477 52.845 63.5195C58.6464 61.7249 64.529 59.0174 70.6019 54.5576C70.6551 54.5182 70.6887 54.459 70.6943 54.3942C72.1747 39.0791 68.2147 25.7757 60.1968 13.9823C60.1772 13.9429 60.1437 13.9147 60.1045 13.8978ZM23.7259 46.3253C20.2276 46.3253 17.3451 43.1136 17.3451 39.1693C17.3451 35.225 20.1717 32.0133 23.7259 32.0133C27.308 32.0133 30.1626 35.2532 30.1066 39.1693C30.1066 43.1136 27.28 46.3253 23.7259 46.3253ZM47.3178 46.3253C43.8196 46.3253 40.9371 43.1136 40.9371 39.1693C40.9371 35.225 43.7636 32.0133 47.3178 32.0133C50.9 32.0133 53.7545 35.2532 53.6986 39.1693C53.6986 43.1136 50.9 46.3253 47.3178 46.3253Z"
          fill="currentColor"
        />
      </svg>
    </a>
  </footer>
</template>

<style>
@import "@fontsource-variable/source-serif-4";

:root {
  --bg: #12284f;
  --marial: #1d4283;
  --brown: #5a3b24;
  --tan: #d9b88f;
  --cream: #efe6d6;
  --muted: #aebbd6;
  color-scheme: dark;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--cream);
  font:
    1.15rem/1.7 "Source Serif 4 Variable",
    ui-sans-serif,
    system-ui,
    sans-serif;
  border-top: 0.5rem solid var(--brown);
  padding-bottom: 2.5rem;
}
.wrap {
  max-width: 72rem;
  margin: 0 auto;
  padding: 0 1.5rem;
}

header {
  padding-top: 2.5rem;
  padding-bottom: 1.5rem;
}
header img {
  display: block;
  width: min(24rem, 80%);
  height: auto;
}

.letter {
  display: grid;
  gap: 2rem 5rem;
  padding-top: 3rem;
  padding-bottom: 5rem;
  border-top: 1px solid var(--marial);
}
h1 {
  margin: 0;
  font-weight: 400;
  font-size: clamp(2.6rem, 6vw, 4.6rem);
  line-height: 1.05;
  text-wrap: balance;
}
.letter p {
  margin: 0 0 1.25rem;
  max-width: 34rem;
}
.lead {
  font-size: 1.5rem;
  line-height: 1.5;
}
.sign {
  margin-top: 2rem;
  font-style: italic;
  font-size: 1.6rem;
  color: var(--tan);
}
@media (min-width: 56rem) {
  .letter {
    grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  }
  h1 {
    position: sticky;
    top: 2rem;
    align-self: start;
  }
}

.gallery {
  background: var(--brown);
  padding: 4rem 0 5rem;
}
.gallery h2 {
  margin: 0 0 2rem;
  font-weight: 400;
  font-size: 2.2rem;
}
.grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 17rem), 1fr));
}
.grid button {
  padding: 0;
  border: 0;
  background: #3d281a;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  cursor: zoom-in;
}
.grid img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
button:focus-visible {
  outline: 3px solid var(--tan);
  outline-offset: 3px;
}

dialog {
  max-width: 96vw;
  max-height: 96vh;
  padding: 0;
  border: 0;
  background: transparent;
}
dialog::backdrop {
  background: rgb(8 18 40 / 0.88);
}
dialog img {
  display: block;
  max-width: 96vw;
  max-height: 92vh;
  margin: auto;
  cursor: zoom-out;
}

footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding-top: 2rem;
  padding-bottom: 2rem;
  color: var(--muted);
  font-size: 1rem;
}
footer a {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--tan);
  text-decoration: none;
}
footer a:hover {
  text-decoration: underline;
  text-underline-offset: 0.25em;
}
footer a:focus-visible {
  outline: 3px solid var(--tan);
  outline-offset: 4px;
}
footer svg {
  flex: none;
  height: 1.1rem;
  width: auto;
}
</style>
