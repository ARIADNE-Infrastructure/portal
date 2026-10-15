import utils from '@/utils/utils';
import { LoadingStatus, GeneralModule } from './General';

export class ContactModule {
  captchaPublicKey = '6Ld9wPQZAAAAABdFgzuc2NDjhb9kz1pjHx8dkQAu';
  generalModule: GeneralModule;
  errorMsg = '';
  successMsg = '';
  mail = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  constructor (generalModule: GeneralModule) {
    this.generalModule = generalModule;
  }

  async sendMail (captchaResponse: string) {
    this.generalModule.updateLoadingStatus(LoadingStatus.Locked);

    const res: any = await utils.request('/mail', { ...this.mail, captcha: captchaResponse }, 'POST');

    if (res.data?.ok) {
      const sendingEmail = this.mail.email;
      this.clearMail();
      this.clearMessages();
      this.successMsg ='Your mail has been sent and a copy has been sent to ' + sendingEmail + '. Thank you.';

    } else {
      this.errorMsg = res.data?.error || 'Error: Could not send the mail. Please try again later.';
    }

    this.generalModule.updateLoadingStatus(LoadingStatus.None);
  }

  clearMail () {
    this.mail.name = '';
    this.mail.email = '';
    this.mail.subject = '';
    this.mail.message = '';
  }

  clearMessages () {
    this.errorMsg = '';
    this.successMsg = '';
  }

  setSubject (subject: string) {
    this.mail.subject = subject;
  }

  get getMail () {
    return this.mail;
  }

  get getErrorMsg () {
    return this.errorMsg;
  }

  get getSuccessMsg () {
    return this.successMsg;
  }

  get getCaptchaPublicKey () {
    return this.captchaPublicKey;
  }
}
