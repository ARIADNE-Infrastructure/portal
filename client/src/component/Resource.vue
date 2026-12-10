<template>
  <div>
    <div
      v-if="!forced && (isLoading || !resource)"
      class="py-3x px-base mx-auto max-w-screen-xl"
    >
      <h1 class="text-lg text-center text-midGray">
        Loading resource..
      </h1>
    </div>

    <div v-else class="text-mmd">
      <div v-if="fromPath">
        <b-link
          :to="utils.paramsToString(fromPath.path, params)"
          class="p-md bg-black-80 text-white border-b-base border-black hover:bg-blue transition-bg duration-300 w-full block text-center"
        >
          <i class="fas fa-long-arrow-alt-left mr-sm"></i>
          Back to {{ fromPath.title }}
        </b-link>
      </div>

      <div>
        <resource-map v-if="resource" />
      </div>

      <!-- crumbtrails -->
      <div>
        <div v-if="backtoPreviousItem" class="border-b-base border-gray">
          <div class="max-w-screen-xl py-sm px-base mx-auto w-full lg:flex">
            <router-link ref="link" :to="backtoPreviousItem.path" class="">
              <i class="fas fa-arrow-left mr-sm"></i> <strong>Back to:</strong> {{ utils.trimString(backtoPreviousItem.title, 50) }}
            </router-link>
          </div>
        </div>
      </div>

      <article class="py-xl px-base mx-auto max-w-screen-xl lg:flex">
        <div class="pt-xl w-full lg:w-2/3 lg:pr-2x">

          <!-- main title -->
          <div class="mt-xs">
            <div class="flex justify-between items-center">
              <div>
                <h1 class="text-2xl">{{ mainTitle }}</h1>
              </div>

              <!-- icons -->
              <div class="ml-base flex">
                <help-tooltip v-if="isCtsCertified" title="CoreTrustSeal Certified" top=".3rem" right="3.5rem">
                  <a href="https://www.coretrustseal.org/" target="_blank" class="w-3x h-3x">
                    <img :src="`${ assets }/resource/cts.png`" width="300" height="300" alt="CoreTrustSeal Certified" class="w-full backface-hidden">
                  </a>
                </help-tooltip>

                <help-tooltip v-if="hasIiifUrls" title="Has iiif images" top=".-3rem" right="3.5rem">
                  <span class="w-3x h-3x grayscale hover:grayscale-0 transition-all duration-300" style="transform:scale(0.7);">
                    <img :src="`${ assets }/resource/iiif.png`" width="300" height="300" alt="Has iiif images" class="w-full backface-hidden">
                  </span>
                </help-tooltip>

                <help-tooltip v-if="hasObjectUrls" title="Has 3d objects" top=".-3rem" right="3.5rem">
                  <span class="w-3x h-3x grayscale hover:grayscale-0 transition-all duration-300">
                    <img :src="`${ assets }/resource/3d.png`" width="300" height="300" alt="has 3d data" class="w-full backface-hidden">
                  </span>
                </help-tooltip>
              </div>
            </div>

            <!-- other lang titles -->
            <multi-lang-info
              :nativeInfoText="nativeTitle"
              nativeInfoIconHelpText="Title in native language for this resource"
              nonNativeInfoTitleActive="Hide titles in other languages"
              nonNativeInfoTitleInactive="Show titles in other languages"
              :nonNativeInfoList="nonNativeTitles"
            />
          </div>

          <!-- description -->
          <div class="mt-2x pt-xs mb-3x lg:mb-2x">
            <h3 class="text-lg font-bold mb-md">
              <i class="fas fa-info-circle mr-sm" />
              Description
            </h3>
            <span class="whitespace-pre-line break-word">{{ mainDescription }}</span>

            <!-- other lang description -->
            <multi-lang-info
              :nativeInfoText="nativeDescription"
              nativeInfoIconHelpText="Description in native language for this resource"
              nonNativeInfoTitleActive="Hide descriptions in other languages"
              nonNativeInfoTitleInactive="Show descriptions in other languages"
              :nonNativeInfoList="nonNativeDescriptions"
            />
          </div>
          <resource-links class="mt-lg block lg:hidden" :resourceId="id" />
          <resource-main class="mt-lg" />
        </div>

        <div class="w-full lg:w-1/3 lg:pt-xl lg:pl-2x lg:border-l-base border-gray">
          <resource-links class="hidden lg:block" :resourceId="id" />
          <resource-sidebar :initResource="initResource" />
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import { watch, onMounted, nextTick } from 'vue';
import { $ref, $computed } from 'vue/macros';
import { useRoute, useRouter, onBeforeRouteLeave } from 'vue-router'
import { searchModule, generalModule, resourceModule, breadCrumbModule } from '@/store/modules';
import utils from '@/utils/utils';
import BLink from '@/component/Base/Link.vue';
import ResourceMap from './Resource/HeaderMap.vue';
import ResourceLinks from './Resource/Links.vue';
import ResourceMain from './Resource/Main.vue';
import ResourceSidebar from './Resource/Sidebar.vue';
import HelpTooltip from '@/component/Base/Tooltip.vue';
import MultiLangInfo from './Resource/MultiLangInfo.vue';

const props = defineProps<{
  id: string
}>();

const router = useRouter();
const route = useRoute();
let forced: boolean = $ref(false);

const isLoading: boolean = $computed(() => generalModule.getIsLoading);
const assets = $computed(() => generalModule.getAssetsDir);
const resource = $computed(() => resourceModule.getResource);
const params = $computed(() => searchModule.getParams);
const fromPath = $computed(() => utils.objectIsNotEmpty(params) ? resourceModule.getFromPath : null);

const backtoPreviousItem = $computed(() => breadCrumbModule.getPrevious);

const mainTitle = $computed(() => resourceModule.getMainTitle(resource));
const isCtsCertified = $computed(() => resourceModule.getIsCtsCertified(resource));
const nativeTitle = $computed(() => resourceModule.getNativeTitle(resource));
const nonNativeTitles = $computed(() => resourceModule.getNonNativeTitles(resource));

const hasIiifUrls = $computed(() => resourceModule.getIiifUrls(resource).length);
const hasObjectUrls = $computed(() => resourceModule.get3dObjectUrls(resource).length);

const mainDescription = $computed(() => resourceModule.getMainDescription(resource));
const nativeDescription = $computed(() => resourceModule.getNativeDescription(resource));
const nonNativeDescriptions = $computed(() => resourceModule.getNonNativeDescriptions(resource));

onMounted(() => {
  initResource(props.id);
});

const initResource = async (id: any, force: boolean = false) => {
  id = String(id);
  forced = force;

  if (resource?.id && resource.id === id && !force) {
    return;
  }

  if (!force) {
    resourceModule.setResourceParamsThematical('');
  }

  await resourceModule.setResource(id);

  nextTick(() => {
    if (!resource) {
      router.replace('/404');
    } else {
      generalModule.setMeta({
        title: (resource.title?.text && resource.title?.text.trim()) ? resource.title?.text : 'No title',
        description: resource?.description?.text ? resource?.description?.text.slice(0, 155) : ''
      });
      if (!breadCrumbModule.getFrom?.startsWith("/resource")) {
        breadCrumbModule.resetCrumb();
      }
      breadCrumbModule.setCrumb({
        title: resourceModule.getMainTitle(resource),
        path: route.path,
      });
    }
  });
}

const unwatch = watch(route, async (to: any) => {
  if (to?.params?.id) {
    await initResource(to.params.id);
  }
});

onBeforeRouteLeave(unwatch);
</script>
