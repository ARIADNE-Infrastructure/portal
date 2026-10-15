<template>
  <div v-if="(isValidating || displayDigitalImages.length) && !stopped">
    <h3 class="text-lg font-bold mb-lg">
      <i class="far fa-image mr-sm"></i> Images
    </h3>

    <!-- loading -->
    <div v-if="isValidating">
      Loading..
    </div>
    <div v-else>
      <!-- slider -->
      <carousel :items-to-show="Math.min(displayDigitalImages.length, amountToShow)" :wrapAround="displayDigitalImages.length > amountToShow">
        <slide v-for="(url, key) in displayDigitalImages" :key="key">
          <div class="cursor-pointer hover:opacity-80 duration-300 px-sm pb-md" @click.prevent="activeUrl = url">
            <img :src="url" class="max-w-full" style="max-height: 350px">
          </div>
        </slide>
        <template #addons>
          <div v-if="displayDigitalImages.length > amountToShow">
            <navigation />
            <pagination />
          </div>
        </template>
      </carousel>

      <!-- popup -->
      <div
        class="fixed top-0 left-0 w-full h-full bg-black-80 justify-center items-center cursor-pointer z-20"
        :class="activeUrl ? 'flex' : 'hidden'"
        @click="activeUrl = ''"
      >
        <img v-if="activeUrl" :src="activeUrl" class="max-w-full max-h-full">
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import 'vue3-carousel/dist/carousel.css';
import { watch } from 'vue';
import { $computed, $ref, $$ } from 'vue/macros';
import { onBeforeRouteLeave } from 'vue-router'
import { Carousel, Slide, Pagination, Navigation } from 'vue3-carousel';
import { generalModule, resourceModule } from '@/store/modules';

const emit = defineEmits(['error']);
const window = $computed(() => generalModule.getWindow);
const resource = $computed(() => resourceModule.getResource);
const digitalImages: Array<string> = $computed(() => resourceModule.getDigitalImages(resource));
let amountToShow: number = $ref(generalModule.isMobile() ? 1 : 3);
let validDigitalImages: Array<string> = $ref([]);
let filteredDigitalImages: Array<string> = $ref([]);
let displayDigitalImages: Array<string> = $ref([]);
let isValidating: boolean = $ref(true);
let activeUrl: string = $ref('');
let stopped: boolean = false;

// validates all images before use
let count = 0;
digitalImages.forEach((url: string, index: number) => {
  const img = new Image();
  const next = () => {
    img.onload = null;
    img.onerror = null;
    if ((++count >= digitalImages.length || filteredDigitalImages.length === 3) && !stopped) {
      displayDigitalImages = filteredDigitalImages.slice();
      isValidating = false;
      if (count >= digitalImages.length) {
        emit('error', !displayDigitalImages.length);
      }
    }
  }
  img.onload = () => {
    validDigitalImages[index] = url;
    filteredDigitalImages = validDigitalImages.filter((url: string) => url);
    next();
  }
  img.onerror = next;
  img.src = url;
});

const unwatch = watch($$(window), () => amountToShow = generalModule.isMobile() ? 1 : 3);

onBeforeRouteLeave(() => {
  stopped = true;
  unwatch();
});
</script>

<style>
.carousel__next, .carousel__prev{
  background: #D5A03A;
  transition: opacity 0.3s;
}
.carousel__next:hover, .carousel__prev:hover{
  opacity: 0.8;
}
.carousel__slide{
  height: inherit !important;
}
</style>
