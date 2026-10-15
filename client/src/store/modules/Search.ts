import utils from '@/utils/utils';
import router from '@/router';
import { LoadingStatus, GeneralModule } from './General';
import { sortOptions, operatorOptions, perPageOptions, whatOrderOptions, helpTexts, orderHelpTexts } from './static/search';
import { aggregationModule } from '../modules';

export interface helpText {
  id: string,
  title: string,
  text: string,
}

export class SearchModule {
  generalModule: GeneralModule;
  params: any = {};
  result: any = {};
  autocomplete: any = {};
  sortOptions: any[] = sortOptions;
  operatorOptions: any[] = operatorOptions;
  perPageOptions: any[] = perPageOptions;
  whatOrderOptions: any[] = whatOrderOptions;
  helpTexts: helpText[] = helpTexts;
  orderHelpTexts: helpText[] = orderHelpTexts;
  totalRecordsCount: any = '';
  reqMap: any = { hits: 0, aggs: 0, map: 0, auto: 0 };
  reqWaiting: any = {};
  filterUpdate: any = null;
  aggsResult: any = {};
  aggsLoading: boolean = false;
  timelineLoading: boolean = false;
  mapLoading: boolean = false;
  mapTotal: number = -1;
  miniMapSearchResult: any = {};
  miniMapNoCenter: boolean = false;

  constructor (generalModule: GeneralModule) {
    this.generalModule = generalModule;
  }

  async setAutocomplete (payload: any) {
    let { type, q } = payload;
    let data: any = '';

    const res: any = await utils.request('/autocomplete', { fields: type, q });

    if (res.ok && res.data?.hits.length && Array.isArray(res.data.hits)) {
      data = res.data;
    }

    this.autocomplete[type + q] = data;
  }

  // sets mini map search
  async setMiniMapSearch (mapParams: any) {
    const reqId = ++this.reqMap.map;
    this.mapLoading = true;
    if (mapParams.ariadneSubject?.includes('Dating')) {
      mapParams = { ...mapParams, ariadneSubject: mapParams.ariadneSubject.replace('Dating', 'Date') };
    }
    const res = await utils.request('/getMiniMapData', mapParams);
    if (reqId === this.reqMap.map) {
      this.miniMapSearchResult = res.data || {};
      this.mapLoading = false;
    }
  }

  async setSearch (payload: any) {
    let currentPath = router.currentRoute.value.path;
    currentPath = currentPath.endsWith('/') ? currentPath.slice(0, -1) : currentPath;

    let path = payload.path ?? currentPath;

    let params: any = utils.getCopy(this.params);
    let currentParams = utils.getCopy(params);
    let updateUrl = true;

    if (payload.clear) {
      params = {};
    }

    if (payload.fromRoute) {
      updateUrl = false;
      params = {};
      payload = {};
      let urlParams = new URLSearchParams(location.search);
      urlParams.forEach((val: any, key: string) => payload[key] = val);
    }

    for (let key in payload) {
      if (payload[key] && key !== 'clear' && key !== 'path' && key !== 'replaceRoute') {
        params[key] = payload[key];
      } else {
        delete params[key];
      }
    }
    if (params.sort === 'distance' && !params.bbox) {
      delete params.sort;
      delete params.order;
    }
    if (params.page) {
      params.page = parseInt(params.page)
    }
    if (!params.q) {
      params.q = '';
    }
    params.q = params.q.toLowerCase();

    if (utils.objectEquals(params, currentParams) && path === currentPath && !payload.forceReload) {
      return;
    }

    let filterUpdate: any = null;
    if ((params.q || null) !== (currentParams.q || null)) {
      filterUpdate = { q: '' };
    } else {
      for (let key in aggregationModule.getDescriptions) {
        if ((params[key] || null) !== (currentParams[key] || null)) {
          if (!filterUpdate) {
            filterUpdate = {};
          }
          filterUpdate[key] = params[key];
        }
      }
    }
    if (filterUpdate || this.filterUpdate) {
      this.filterUpdate = filterUpdate;
    }

    if (updateUrl) {
      // only update url if it's not identifcal to current
      const stringParams = utils.objectConvertNumbersToStrings(params);

      if (!utils.objectEquals(router.currentRoute.value.query, stringParams) || path !== currentPath) {
        if (currentPath === '/browse/where' && !payload.path) {
          router.replace(utils.paramsToString(path, params));
        } else {
          router.push(utils.paramsToString(path, params));
        }
      }
    }

    const time = Date.now();
    const reqId = ++this.reqMap.hits;
    this.generalModule.updateLoadingStatus(payload.loadingStatus ?? LoadingStatus.Locked);
    this.updateParams(params);

    const sendParams = { ...params, ...this.getDefaultSort() }
    if (sendParams.ariadneSubject?.includes('Dating')) {
      sendParams.ariadneSubject = sendParams.ariadneSubject.replace('Dating', 'Date')
    }
    const res = await utils.request('/search', sendParams);
    const data: any = res.data;

    if (reqId !== this.reqMap.hits) {
      return;
    }

    if (data?.hits) {
      data.hits.forEach((hit: any) => {
        if (hit.data.aatSubjects?.length && hit.data.derivedSubject?.length) {
          hit.data.derivedSubject = [...hit.data.derivedSubject, ...hit.data.aatSubjects];
          hit.data.aatSubjects = [];
        }
        for (let key in hit.data) {
          if (Array.isArray(hit.data[key])) {
            hit.data[key] = hit.data[key].filter(v => v);
          }
        }
        if (hit.data.resourceType?.toLowerCase() === 'date') {
          hit.data.resourceType = 'dating';
        }
        if (Array.isArray(hit.data.ariadneSubject)) {
          hit.data.ariadneSubject.forEach((s: any) => {
            if (s.prefLabel === 'Date') {
              s.prefLabel = 'Dating';
            }
          });
        }
      });
    }

    if (data && !data.error) {
      this.result = {
        total: data.total,
        hits: data.hits,
        time: Math.round(((Date.now() - time) / 1000) * 100) / 100,
        aggs: data.aggregations
      };
    } else if (data?.error && data?.error.msg == 'Scrolling exceeded maximum') {
      this.result = { error: 'Scrolling exceeded maximum. Please use filters and/or search to narrow down your search.' };
    } else {
      this.result = { error: 'Internal error. Search failed..' };
    }

    this.generalModule.updateLoadingStatus(LoadingStatus.None);
  }


   // Aggregations are fetched and queried separately backend. Aggs are used for filters on frontend
  setAggregationSearch (routerQuery: any) {
    const currentPath = router.currentRoute.value.path;
    let sendParams = { ...routerQuery };

    const reqId = ++this.reqMap.aggs;
    this.aggsLoading = true;

    sendParams = { ...sendParams, ...this.getDefaultSort() }
    if (sendParams.ariadneSubject?.includes('Dating')) {
      sendParams.ariadneSubject = sendParams.ariadneSubject.replace('Dating', 'Date')
    }
    if (sendParams.mapq) {
      sendParams.mapqAggs = true;
    }

    utils.request('/getSearchAggregationData', sendParams).then(res => {
      if (reqId === this.reqMap.aggs) {
        const data: any = res.data;

        if (!res.ok) {
          this.updateAggsResult({ error: 'Internal error. Search failed..' });
          this.aggsLoading = false;

        } else if (utils.objectIsEmpty(data?.aggregations)) {
          this.updateAggsResult({});

        } else {
          const pinned = data.aggregations.pinned;
          if (pinned) {
            delete data.aggregations.pinned;
          }
          if (utils.objectIsEmpty(data.aggregations)) {
            this.updateAggsResult({});

          } else {
            for (let key in data.aggregations) {
              while (data.aggregations[key]?.[key]) {
                data.aggregations[key] = data.aggregations[key][key];
              }
            }
            if (Array.isArray(data.aggregations.ariadneSubject?.buckets)) {
              data.aggregations.ariadneSubject.buckets.forEach((b: any) => {
                if (b?.key === 'Date') {
                  b.key = 'Dating';
                }
              });
            }
            const derived = data.aggregations.derivedSubject?.buckets;
            if (Array.isArray(derived)) {
              data.aggregations.derivedSubject.buckets = derived.slice(0, 20);
            }
            if (currentPath === '/search' || currentPath === '/browse/when') {
              if (this.timelineLoading) {
                data.aggregations.range_buckets = {};
              } else {
                data.aggregations.range_buckets = this.reqWaiting[reqId];
                this.clearReqWaiting();
              }
            }
            this.updateAggsResult({
              total: data.total,
              hits: data.hits,
              aggs: data.aggregations,
              derived,
              pinned,
            });
          }
        }
        this.aggsLoading = false;
      }
    });

    if (currentPath === '/search' || currentPath === '/browse/when') {
      this.setTimelineSearch({ sendParams, reqId });
    }
  }

  // this is sometimes very slow - so do separately or search page
  async setTimelineSearch (payload: any) {
    const params = payload.sendParams;
    const reqId = payload.reqId;

    this.timelineLoading = true;

    const res: any = await utils.request('/getSearchAggregationData', { ...params, ...{ timeline: 'true' }});

    if (reqId === this.reqMap.aggs && res.data?.aggregations?.range_buckets) {
      if (this.aggsLoading) {
        this.reqWaiting[reqId] = res.data.aggregations.range_buckets;
      } else {
        this.aggsResult.aggs.range_buckets = res.data.aggregations.range_buckets;
        this.clearReqWaiting();
        this.updateAggsResult({
          total: this.aggsResult.total,
          hits: this.aggsResult.hits,
          aggs: this.aggsResult.aggs,
          derived: this.aggsResult.derived,
          pinned: this.aggsResult.pinned,
        });
      }
    }

    if (reqId === this.reqMap.aggs) {
      this.timelineLoading = false;
    }
  }

  async setTotalRecordsCount () {
    const res = await utils.request('/getTotalRecordsCount');
    this.totalRecordsCount = res.data || '0';
  }

  clearReqWaiting () {
    this.reqWaiting = {};
  }

  updateMiniMapSearchResult (resultMap: any) {
    this.miniMapSearchResult = resultMap;
  }

  updateParams (params: any) {
    this.params = params;
  }

  resetResultState () {
    this.result = {};
    this.aggsResult = {};
    this.params = {};
  }

  updateAggsResult (result: any) {
    this.aggsResult = result;
    if (this.filterUpdate) {
      for (let key in this.filterUpdate) {
        aggregationModule.clearFilterOptions(key);
      }
      this.filterUpdate = null;
    }
  }

  updateMapTotal (value: number) {
    this.mapTotal = value;
  }

  updateMiniMapNoCenter (value: boolean) {
    this.miniMapNoCenter = value;
  }

  getDefaultSort (): any {
    if (this.params.sort && this.params.order && (this.params.sort !== 'distance' || this.params.bbox)) {
      return {
        sort: this.params.sort,
        order: this.params.order,
      };
    }
    if (this.params.q) {
      return {
        sort: '_score',
        order: 'desc',
      }
    }
    if (this.params.bbox) {
      return {
        sort: 'distance',
        order: 'asc',
      }
    }
    return {
      sort: 'issued',
      order: 'desc',
    }
  }

  get getMiniMapNoCenter (): boolean {
    return this.miniMapNoCenter;
  }

  get getTotalRecordsCount (): any {
    return new Intl.NumberFormat('en',{style: 'decimal'}).format(this.totalRecordsCount);
  }

  get getParams (): any {
    return this.params;
  }

  get getResult (): any {
    return this.result;
  }

  get getAggsResult (): any {
    return this.aggsResult;
  }

  get getIsAggsLoading (): boolean {
    return this.aggsLoading;
  }

  get getIsTimelineLoading (): boolean {
    return this.timelineLoading;
  }

  get getIsMapLoading (): boolean {
    return this.mapLoading;
  }

  get getMapTotal (): number {
    return this.mapTotal || 0;
  }

  get getAutoComplete (): any {
    return this.autocomplete;
  }

  get getSortOptions (): any[] {
    return this.sortOptions;
  }

  get getPerPageOptions (): any[] {
    return this.perPageOptions;
  }

  get getPerPage (): string {
    return this.params?.size || '20';
  }

  get getWhatOrderOptions (): any[] {
    return this.whatOrderOptions;
  }

  get getOperatorOptions (): any[] {
    return this.operatorOptions;
  }

  get getOperator (): string {
    return this.params?.operator || '';
  }

  get getHelpTexts (): helpText[] {
    return this.helpTexts;
  }

  get getOrderHelpTexts (): helpText[] {
    return this.orderHelpTexts;
  }

  get getMiniMapSearchResult () {
    return this.miniMapSearchResult;
  }

}
