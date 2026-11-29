// @ts-nocheck
'use client'
/* Ported from the Figma Make design (HomeMedia.vue). Markup and styles are kept identical to the design; edit with care. */
/* eslint-disable */
import { Fragment, type ReactNode } from 'react'
import { ref, elRef, computed, watch, watchEffect, onMounted, onBeforeUnmount, onUnmounted, nextTick, reactive, shallowRef, useRoute, useRouter, RouterLink, Dyn, Transition, cx, sx, vb, vfor, ds } from './vue-compat'
import { useSiteIndex, useSiteContent, useHomeMedia } from './site-data'
import './HomeMedia.css'


const workAlbum = {
  title: 'Ministry at work',
  images: [{
    "url": "/img/www.mofed.gov.et/media/filer_public/cf/c4/cfc4d34e-23f3-4abf-aaeb-1abe78ffc5c0/photo_2026-05-14_18-24-09.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/cf/c4/cfc4d34e-23f3-4abf-aaeb-1abe78ffc5c0/photo_2026-05-14_18-24-09.jpg",
    "alt": "Riverside development project site financed through the €5 million Ethiopia–Italy agreement"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/bb/56/bb568d34-0d0d-4a62-9c96-3f52c32e890f/photo_2026-05-14_18-24-08.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/bb/56/bb568d34-0d0d-4a62-9c96-3f52c32e890f/photo_2026-05-14_18-24-08.jpg",
    "alt": "Officials on a field visit to the riverside development project"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/f6/c5/f6c5f07f-d742-423a-9464-81c9b2551ad9/692117000_1416861927149387_9124969137959308188_n.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/f6/c5/f6c5f07f-d742-423a-9464-81c9b2551ad9/692117000_1416861927149387_9124969137959308188_n.jpg",
    "alt": "ATI honours development partners for 15 years of transforming Ethiopia’s agriculture"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/76/d5/76d5fafa-c428-42e2-a8e6-e36cd3aad47f/photo_2026-04-08_16-46-48.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/76/d5/76d5fafa-c428-42e2-a8e6-e36cd3aad47f/photo_2026-04-08_16-46-48.jpg",
    "alt": "Water infrastructure equipment handed over to support conflict-affected communities"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/30/6e/306e64d6-e1f2-463d-9935-a9d85489f669/photo_2026-04-08_16-46-56.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/30/6e/306e64d6-e1f2-463d-9935-a9d85489f669/photo_2026-04-08_16-46-56.jpg",
    "alt": "Handover of critical water infrastructure equipment"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/73/ea/73eae747-72ad-4122-a3a5-7ce7e06a7508/photo_2026-05-14_18-24-04.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/73/ea/73eae747-72ad-4122-a3a5-7ce7e06a7508/photo_2026-05-14_18-24-04.jpg",
    "alt": "Ethiopia and Italy sign a €5 million agreement for riverside development"
  }, {
    "url": "/img/www.mofed.gov.et/media/filer_public/c8/d3/c8d3518a-fad2-4e21-ae05-b2c6e1424a61/photo_2026-04-08_16-47-06.jpg",
    "thumbnail": "/img/www.mofed.gov.et/media/filer_public/c8/d3/c8d3518a-fad2-4e21-ae05-b2c6e1424a61/photo_2026-04-08_16-47-06.jpg",
    "alt": "Communities receive water infrastructure equipment"
  }]
};

const layout = ['big', '', '', 'wide', '', '', 'wide'];

const playlistIds = ['nod9J80EUhc', 'NP4iT5bZX8o', '6cS8h1BxmCc', 'SCVF4ktnrB8'];

const tags: Record<string, string> = {
  nod9J80EUhc: 'Economic reform',
  NP4iT5bZX8o: 'PPP · ETV',
  '6cS8h1BxmCc': 'Partnerships · ETV',
  R7qOxk1nQrM: 'Leadership',
  SCVF4ktnrB8: 'Explainer'
};

let videoObserver: IntersectionObserver | undefined;

const isAmharic = (text: string) => /[ሀ-፿]/.test(text);

function cleanTitle(title: string) {
  return title.replace(/^1 1 /, '').replace(/ ሰኔ 26 2017 ዓ ም ETV$/, '').replace(/ ETV$/, '').replace('MOF', 'MoF');
}

export default function HomeMedia({ children }: { children?: ReactNode }) {
const media = useHomeMedia()
const viewer = elRef<HTMLDialogElement | null>(null);

const albumIndex = ref(0);

const photoIndex = ref(0);

const albums = [workAlbum, ...media.albums.filter((item: any) => !/[ሀ-፿]/.test(item.title))];

const album = computed(() => albums[albumIndex.value]);

const photo = computed(() => album.value.images[photoIndex.value]);

const tiles = computed(() => album.value.images.slice(0, 7).map((image, index) => ({
  ...image,
  index,
  cls: layout[index] || ''
})));

const playlist = playlistIds.map(id => media.videos.find(video => video.id === id)).filter(Boolean) as typeof media.videos;

const selectedVideo = ref(playlist[0]);

const playing = ref(false);

const videoSection = elRef<HTMLElement | null>(null);

const videoVisible = ref(false);

const videoMotionReady = ref(false);

onMounted(() => {
  if (!videoSection.value || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  videoMotionReady.value = true;
  videoObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      videoVisible.value = true;
      videoObserver?.disconnect();
    }
  }, {
    threshold: 0.08
  });
  videoObserver.observe(videoSection.value);
});

onBeforeUnmount(() => videoObserver?.disconnect());

function selectAlbum(index: number) {
  albumIndex.value = index;
}

function openPhoto(index: number) {
  photoIndex.value = index;
  viewer.value?.showModal();
}

function movePhoto(direction: number) {
  photoIndex.value = (photoIndex.value + direction + album.value.images.length) % album.value.images.length;
}

function selectVideo(video: typeof playlist[number]) {
  selectedVideo.value = video;
  playing.value = false;
}

  return (<><section  aria-labelledby={"gallery-title"} className={"gal-sec"} data-v-60af42ab=""><div  className={"wrap"} data-v-60af42ab=""><div  className={"sechead"} data-v-60af42ab=""><div  data-v-60af42ab=""><p  className={"eyebrow"} data-v-60af42ab="">{"Photo gallery"}</p><h2  id={"gallery-title"} className={"section-title"} data-v-60af42ab="">{"The Ministry in pictures"}</h2><p  data-v-60af42ab="">{"Official photographs from the Ministry’s forums, signings and engagements."}</p></div><RouterLink  to={"/press-media/photo-gallery/"} className={"more"} data-v-60af42ab="">{"All albums →"}</RouterLink></div><div  className={"galbar"} data-v-60af42ab=""><div  role={"group"} aria-label={"Photo albums"} className={"seg"} data-v-60af42ab="">{vfor(albums, (collection, index) => <button  key={collection.title} type={"button"} aria-pressed={albumIndex.value === index} lang={isAmharic(collection.title) ? 'am' : 'en'} onClick={($event: any) => { (async $event => {
  selectAlbum(index);
})($event) }} className={cx({
  on: albumIndex.value === index
})} data-v-60af42ab="">{ds(collection.title)}</button>)}</div><span  className={"count"} data-v-60af42ab="">{ds(album.value.images.length) + " photographs"}</span></div><div  className={"gal"} data-v-60af42ab="">{vfor(tiles.value, (tile) => <button  key={tile.url} type={"button"} aria-label={'Open photograph: ' + tile.alt} onClick={($event: any) => { (async $event => {
  openPhoto(tile.index);
})($event) }} className={cx(tile.cls)} data-v-60af42ab=""><img  src={tile.url} alt={tile.alt} loading={"lazy"} data-v-60af42ab="" /></button>)}</div></div></section><section  ref={(el: any) => { videoSection.value = el }} aria-labelledby={"videos-title"} className={cx("vid-sec", {
  'motion-ready': videoMotionReady.value,
  'is-visible': videoVisible.value
})} data-v-60af42ab=""><div  className={"wrap"} data-v-60af42ab=""><div  className={"sechead"} data-v-60af42ab=""><div  data-v-60af42ab=""><p  className={"eyebrow"} data-v-60af42ab="">{"Video"}</p><h2  id={"videos-title"} className={"section-title"} data-v-60af42ab="">{"Watch & listen"}</h2><p  data-v-60af42ab="">{"Ministerial remarks, signings and explainers from the Ministry’s official channel."}</p></div><a  href={"https://www.youtube.com/channel/UCZdMnp22u5BJ6n1wfyLpKNQ/videos"} target={"_blank"} rel={"noopener noreferrer"} className={"more"} data-v-60af42ab="">{"YouTube channel ↗"}</a></div><div  className={"vgrid"} data-v-60af42ab=""><div  className={"player"} data-v-60af42ab="">{(playing.value) ? <iframe  key={selectedVideo.value.id} src={'https://www.youtube-nocookie.com/embed/' + selectedVideo.value.id + '?autoplay=1&rel=0'} title={selectedVideo.value.title} allow={"autoplay; encrypted-media; picture-in-picture"} referrerPolicy={"strict-origin-when-cross-origin"} allowFullScreen data-v-60af42ab="" /> : <button  type={"button"} aria-label={'Play ' + selectedVideo.value.title} onClick={($event: any) => { (async $event => {
  playing.value = true;
})($event) }} className={"poster"} data-v-60af42ab=""><img  src={selectedVideo.value.thumbnail} alt={""} data-v-60af42ab="" /><span  className={"shade"} data-v-60af42ab="" /><span  aria-hidden={"true"} className={"play"} data-v-60af42ab=""><svg  viewBox={"0 0 24 24"} data-v-60af42ab=""><path  d={"M7 4v16l13-8z"} data-v-60af42ab="" /></svg></span><span  className={"cap"} data-v-60af42ab=""><span  className={"tag"} data-v-60af42ab="">{ds(tags[selectedVideo.value.id])}</span><b  lang={isAmharic(selectedVideo.value.title) ? 'am' : 'en'} data-v-60af42ab="">{ds(cleanTitle(selectedVideo.value.title))}</b></span></button>}</div><div  className={"vlist"} data-v-60af42ab="">{vfor(playlist, (video) => <button  key={video.id} type={"button"} aria-pressed={selectedVideo.value.id === video.id} onClick={($event: any) => { (async $event => {
  selectVideo(video);
})($event) }} className={cx("vbtn", {
  on: selectedVideo.value.id === video.id
})} data-v-60af42ab=""><span  className={"th"} data-v-60af42ab=""><img  src={video.thumbnail} alt={""} loading={"lazy"} data-v-60af42ab="" /><i  aria-hidden={"true"} data-v-60af42ab=""><svg  viewBox={"0 0 24 24"} data-v-60af42ab=""><path  d={"M7 4v16l13-8z"} data-v-60af42ab="" /></svg></i></span><span  data-v-60af42ab=""><b  lang={isAmharic(video.title) ? 'am' : 'en'} data-v-60af42ab="">{ds(cleanTitle(video.title))}</b><span  className={"s"} data-v-60af42ab="">{ds(tags[video.id])}</span></span></button>)}</div></div></div></section><dialog  ref={(el: any) => { viewer.value = el }} aria-labelledby={"album-viewer-title"} onKeyDown={($event: any) => { if ($event.key !== "ArrowLeft") return; $event.preventDefault(); (async $event => {
  movePhoto(-1);
})($event); if ($event.key !== "ArrowRight") return; $event.preventDefault(); (async $event => {
  movePhoto(1);
})($event) }} onClick={($event: any) => { (async $event => {
  $event.target === viewer.value && viewer.value?.close();
})($event) }} className={"viewer"} data-v-60af42ab=""><div  className={"vh"} data-v-60af42ab=""><h2  id={"album-viewer-title"} lang={isAmharic(album.value.title) ? 'am' : 'en'} data-v-60af42ab="">{ds(album.value.title)}</h2><button  type={"button"} aria-label={"Close photo viewer"} onClick={($event: any) => { (async $event => {
  viewer.value?.close();
})($event) }} className={"x"} data-v-60af42ab="">{"×"}</button></div><img  src={photo.value.url} alt={photo.value.alt} className={"big-photo"} data-v-60af42ab="" /><div  className={"vf"} data-v-60af42ab=""><button  type={"button"} aria-label={"Previous photograph"} onClick={($event: any) => { (async $event => {
  movePhoto(-1);
})($event) }} data-v-60af42ab="">{"←"}</button><p  role={"status"} data-v-60af42ab="">{ds(photoIndex.value + 1) + " / " + ds(album.value.images.length)}</p><button  type={"button"} aria-label={"Next photograph"} onClick={($event: any) => { (async $event => {
  movePhoto(1);
})($event) }} data-v-60af42ab="">{"→"}</button><a  href={photo.value.url} target={"_blank"} rel={"noopener noreferrer"} data-v-60af42ab="">{"Open original ↗"}</a></div></dialog></>)
}
