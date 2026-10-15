import { LoadingStatus, GeneralModule } from './General';
import { fields, types, typesTemporary, objectTypes, thematicals, ctsCertified, validFromPaths } from './static/resource';
import utils from '@/utils/utils';
import router from '@/router';

export class ResourceModule {
  generalModule: GeneralModule;
  resource: any = null;
  fields: any[] = fields;
  types: any = types;
  objectTypes: any = objectTypes;
  typesTemporary: any = typesTemporary;
  ctsCertified: string[] = ctsCertified;
  thematicals: any = thematicals;
  fromPath: any = validFromPaths[0];
  resourceParams: any = { thematical: '' };

  constructor (generalModule: GeneralModule) {
    this.generalModule = generalModule;
  }

  navigateToResource (id: string) {
    router.push('/resource/' + id);
  }

  setResourceParamsThematical (value: string) {
    this.resourceParams.thematical = value;
  }

  async setResource (id: string) {
    let data: any = null;

    this.generalModule.updateLoadingStatus(LoadingStatus.Locked);

    const res: any = await utils.request('/getRecord/' + id, this.resourceParams);

    if (res.data?.id) {
      data = res.data;
      for (let key in data) {
        if (Array.isArray(data[key])) {
          data[key] = data[key].filter(v => v);
        }
      }
      if (Array.isArray(data.ariadneSubject)) {
        data.ariadneSubject.forEach(s => {
          if (s.prefLabel === 'Date') {
            s.prefLabel = 'Dating';
          }
        });
      }
      if (data.resourceType === 'date') {
        data.resourceType = 'dating';
      }
    }

    this.resource = data;
    this.generalModule.updateLoadingStatus(LoadingStatus.None);
  }

  maybeUpdateFromPath (payload: any) {
    if (!payload?.to?.startsWith('/resource')) {
      return;
    }
    const fromPath = validFromPaths.find(from => payload?.from?.startsWith(from.path));
    if (fromPath) {
      this.fromPath = { ...fromPath, path: payload.from };
    }
  }

  // title
  getMainTitle (resource: any) {
    if (resource?.title?.text) {
      return resource.title.text.trim();
    }
    return 'No title';
  }

  getNativeTitle (resource: any) {
    const text = resource.titleOther?.find((item: any) => {
      return item.language === this.resource.language;
    });
    return text ? text.text : '';
  }

  getNonNativeTitles (resource: any) {
    const items = resource.titleOther?.filter((item: any) => {
      return item.language !== this.resource.language;
    });
    return items ? items : [];
  }

  // description
  getMainDescription (resource: any) {
    const text = resource?.description?.text;
    return text ? utils.cleanText(text, true) : 'Resource has no description';
  }

  getNativeDescription (resource: any) {
    const text = resource.descriptionOther?.find((item: any) => {
      return item.language === this.resource.language;
    });
    return text ? utils.cleanText(text.text, true) : '';
  }

  getNonNativeDescriptions (resource: any) {
    const items = resource.descriptionOther?.filter((item: any) => {
      return item.language !== this.resource.language;
    });
    return items ? items : [];
  }

  // audio
  getAudioUrls (resource: any) {
    let urls: any[] = [];
    if (Array.isArray(resource?.digitalMedia)) {
      resource.digitalMedia.forEach((it: any) => {
        if (it?.url && it.type === 'audio' && utils.validUrl(it.url) && !urls.some(u => u.url === it.url) && it.url.startsWith('https://')) {
          urls.push({ url: it.url, name: utils.urlName(it.url) });
        }
      });
    }
    return urls;
  }

  // video
  getVideoUrls (resource: any) {
    let urls: any[] = [];
    if (Array.isArray(resource?.digitalMedia)) {
      resource.digitalMedia.forEach((it: any) => {
        if (it?.url && it.type === 'video' && utils.validUrl(it.url) && !urls.some(u => u.url === it.url) && it.url.startsWith('https://')) {
          urls.push({ url: it.url, name: utils.urlName(it.url) });
        }
      });
    }
    return urls;
  }

  // images
  getDigitalImages (resource: any, onlyPrimary?: boolean) {
    const imgs: string[] = [];
    const addImg = (img: any, prop: string) => {
      if (img && utils.validUrl(img[prop]) && !imgs.includes(img[prop]) && (!onlyPrimary || img.primary)) {
        const media = Array.isArray(resource.digitalMedia) ? resource.digitalMedia.find((it: any) => it.url === img[prop]) : null;
        if (!media || (media && (!media.type || media.type === 'image'))) {
          imgs.push(img[prop]);
        }
      }
    };
    if (Array.isArray(resource?.digitalImage)) {
      resource.digitalImage.forEach((img: any) => ['ariadneUri', 'providerUri'].forEach(prop => addImg(img, prop)));
    }
    if (Array.isArray(resource?.digitalMedia)) {
      resource.digitalMedia.forEach((it: any) => it?.url && (!it.type || it.type === 'image') ? addImg(it, 'url') : null)
    }
    return imgs;
  }

  // Iiif manifest urls
  getIiifUrls (resource: any) {
    const urls: any[] = [];
    if (Array.isArray(resource?.digitalMedia)) {
      resource.digitalMedia.forEach((it: any) => {
        if (it?.url && it.type === 'iiif' && utils.validUrl(it.url) && !urls.some(u => u.url === it.url)) {
          urls.push({ url: it.url, name: it.url, download: (new URLSearchParams('?' + (it.url.split('?')[1] ?? ''))).get('manifests') });
        }
      });
    }
    return urls;
  }

  // 3d data urls
  get3dObjectUrls (resource: any) {
    const urls: any[] = [];
    if (Array.isArray(resource?.digitalMedia)) {
      resource.digitalMedia.forEach((it: any) => {
        const type = it?.type?.toLowerCase();
        if (type && it.url && this.getObjectTypes[type] !== undefined && utils.validUrl(it.url) && !urls.some(u => u.url === it.url) && it.url.startsWith('https://')) {
          urls.push({ url: it.url, type: type, name: utils.urlName(it.url) });
        }
      });
    }
    return urls;
  }

  getIconByTypeName (name: string) {
    const defaultIcon = 'sitemonument';
    const list: any = this.typesTemporary;
    const resourceIcon = list.hasOwnProperty(name) ? list[name] : null;
    let icon = resourceIcon ?? defaultIcon;
    return `${ this.generalModule.getAssetsDir }/resource/${ icon }.png`;
  }

  getIsCtsCertified (resource: any) {
    const publisherName: string = resource.publisher?.find((p: any) => p?.name)?.name ?? '';
    return publisherName ? this.ctsCertified.includes(publisherName) : false;
  }

  get getResource () {
    return this.resource;
  }

  get getFromPath (): string {
    return this.fromPath;
  }

  get getTypes () {
    return this.types;
  }

  get getObjectTypes () {
    return this.objectTypes;
  }

  get getThematicals () {
    return this.thematicals;
  }

  get getCtsCertified (): string[] {
    return this.ctsCertified;
  }

  // params
  get getResourceParams () {
    return this.resourceParams;
  }

  get getFields () {
    return this.fields;
  }
}
