import utils from '@/utils/utils';
import { LoadingStatus, GeneralModule } from './General';

export class SubjectModule {
  subject: any = null;
  generalModule: GeneralModule;

  constructor (generalModule: GeneralModule) {
    this.generalModule = generalModule;
  }

  async setSubject (id: string) {
    this.generalModule.updateLoadingStatus(LoadingStatus.Locked);

    const res: any = await utils.request('/getSubject/' + id);
    this.subject = res.data?.id ? res.data : null;

    this.generalModule.updateLoadingStatus(LoadingStatus.None);
  }

  get getSubject () {
    return this.subject;
  }
}
