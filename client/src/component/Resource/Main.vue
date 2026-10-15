<template>
  <div>
    <section :class="sectionClass">
      <resource-main-metadata
        :itemClass="itemClass"
        :bClass="bClass"
      />
    </section>

    <section :class="sectionClass">
      <div>
        <h3 class="text-lg font-bold mb-lg">
          <i class="fas fa-users mr-sm"></i>
          Responsible person and organisations
        </h3>
        <resource-filtered-items v-for="(person, key) in persons" :key="key"
          :items="resource[person.prop]"
          :class="itemClass"
          slotType="person"
          filter="name"
          :query="person.query"
          :title="person.title"
        />
        <resource-filtered-items
          :items="resource.providedSubject"
          :class="itemClass"
          slotType="prop"
          filter="prefLabel"
          title="Provided subject"
        />
        <div v-if="resource.accrualPeriodicity" :class="itemClass">
          <b :class="bClass">Accrual Periodicity:</b>
          <b-link :to="utils.paramsToString('/search', {q: resource.accrualPeriodicity})">
            <span>{{resource.accrualPeriodicity}}</span>
          </b-link>
        </div>
        <div v-if="resource.contactPoint" :class="itemClass">
          <b :class="bClass">Contact point:</b>
          <span>{{ resource.contactPoint }}</span>
        </div>
        <div v-if="resource.packageId" :class="itemClass">
          <b :class="bClass">Package ID:</b>
          <span>{{ resource.packageId }}</span>
        </div>
        <div v-if="resource.providerId" :class="itemClass">
          <b :class="bClass">Provider ID:</b>
          <span>{{ resource.providerId }}</span>
        </div>
        <div v-if="resource.size" :class="itemClass">
          <b :class="bClass">Size:</b>
          <span>{{ resource.size }}</span>
        </div>
      </div>
    </section>

    <section :class="sectionClass">
      <div>
        <h3 class="text-lg font-bold mb-lg">
          <i class="fas fa-balance-scale mr-sm"></i>
          Licence information
        </h3>
        <div v-if="resource.accessRights && resource.accessRights !== resource.accessPolicy" :class="itemClass">
          <b :class="bClass">Access Rights:</b>
          <b-link v-if="utils.validUrl(resource.accessRights)"
            :href="resource.accessRights"
            target="_blank"
            class="break-word"
            :useDefaultStyle="true">
            {{ resource.accessRights }}
          </b-link>
          <span v-else class="break-word">
            {{ resource.accessRights }}
          </span>
        </div>
        <div v-if="utils.validUrl(resource.accessPolicy)" :class="itemClass">
          <b :class="bClass">Access Policy:</b>
          <b-link
            :href="resource.accessPolicy"
            target="_blank"
            class="break-word"
            :useDefaultStyle="true"
          >
            {{ resource.accessPolicy }}
          </b-link>
        </div>
      </div>
    </section>

    <section v-if="resource.distribution" :class="sectionClass">
      <resource-filtered-items :items="resource.distribution">
        <template v-slot="{ item }">
          <div>
            <h3 class="text-lg font-bold mb-lg">
              <i class="fas fa-network-wired mr-sm"></i>
              Distribution
            </h3>
            <div v-if="item.title" :class="itemClass">
              <b :class="bClass">Title:</b>
              <span>{{ item.title }}</span>
            </div>
            <div v-if="item.description" :class="itemClass">
              <b :class="bClass">Description:</b>
              <div class="mt-sm whitespace-pre-line">{{ utils.cleanText(item.description, true) }}</div>
            </div>
            <div v-if="utils.validUrl(item.accessURL)" :class="itemClass">
              <b :class="bClass">Access URL:</b>
              <b-link
                :href="item.accessURL"
                target="_blank"
                class="break-word"
                :useDefaultStyle="true"
              >
                {{ item.accessURL }}
              </b-link>
            </div>
            <div v-if="item.issued" :class="itemClass">
              <b :class="bClass">Issued:</b>
              <span>{{ utils.formatDate(item.issued) }}</span>
            </div>
            <div v-if="item.modified" :class="itemClass">
              <b :class="bClass">Last updated:</b>
              <span>{{ utils.formatDate(item.modified) }}</span>
            </div>
          </div>
        </template>
      </resource-filtered-items>
    </section>

    <section v-if="audioUrls.length && !errMap.audio" :class="sectionClass">
      <resource-main-audio @error="checkError('audio', $event)" />
    </section>

    <section v-if="videoUrls.length && !errMap.video" :class="sectionClass">
      <resource-main-video @error="checkError('video', $event)" />
    </section>

    <section v-if="digitalImages.length && !errMap.images" :class="sectionClass">
      <resource-main-images @error="checkError('images', $event)" />
    </section>

    <section v-if="objectUrls.length && !errMap.objects && !generalModule.isMobile()" :class="sectionClass">
      <resource-main-objects @error="checkError('objects', $event)" />
    </section>

    <section v-if="iiifUrls.length && !errMap.iiifs" :class="sectionClass">
      <resource-main-iiifs @error="checkError('iiifs', $event)" />
    </section>

    <section :class="sectionClass + ' hidden lg:block'">
      <div>
        <h3 class="text-lg font-bold mb-lg">
          <i class="fas fa-question-circle mr-sm"></i>
          About
        </h3>
        <p>
          More about the resource information. See the <b-link href="https://ariadne-infrastructure.github.io/docs/Portal_User_Guide/Section-5_Resources" target="_blank" class="text-blue transition-colors duration-300 hover:text-darkGray hover:underline">Portal User Guide</b-link> for further information.
        </p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { $computed } from 'vue/macros';
import { generalModule, resourceModule } from '@/store/modules';
import BLink from '@/component/Base/Link.vue';
import ResourceFilteredItems from './FilteredItems.vue';
import ResourceMainMetadata from './Main/Metadata.vue';
import ResourceMainAudio from './Main/Audio.vue';
import ResourceMainVideo from './Main/Video.vue';
import ResourceMainImages from './Main/Images.vue';
import ResourceMainIiifs from './Main/Iiifs.vue';
import ResourceMainObjects from './Main/Objects.vue';
import utils from '@/utils/utils';

const resource = $computed(() => resourceModule.getResource);
const audioUrls = $computed(() => resourceModule.getAudioUrls(resource));
const videoUrls = $computed(() => resourceModule.getVideoUrls(resource));
const digitalImages = $computed(() => resourceModule.getDigitalImages(resource));
const iiifUrls = $computed(() => resourceModule.getIiifUrls(resource));
const objectUrls = $computed(() => resourceModule.get3dObjectUrls(resource));
const sectionClass = 'py-md mb-lg';
const itemClass = 'border-b-base border-gray mb-md pb-md last:border-b-0 last:pb-none last:mb-none';
const bClass = 'mr-sm';
const errMap = $ref({});
const checkError = (type: string, err: boolean) => errMap[type] = errMap[type] || err;

const persons = [
  { prop: 'creator', title: 'Creator', query: 'creator' },
  { prop: 'contributor', title: 'Contributor', query: 'contributor' },
  { prop: 'owner', title: 'Owner', query: 'owner' },
  { prop: 'responsible', title: 'Responsible', query: 'responsible' }
];
</script>
