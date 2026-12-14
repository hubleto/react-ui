import { type FormMeta, type FormTab } from "../components/fc/FormInterfaces";

export interface FormExtraButton {
  title: string,
  icon: string,
  onClick: any,
}

export interface FormCustomizerOptions {
  /**
   * Apply only to forms of this app (e.g. 'Hubleto/App/Community/Invoices'). Needed for component
   * names used by several apps (e.g. FormPayment, FormItem). Without it, all forms with the name are customized.
   */
  parentApp?: string,
}

/**
 * Customizations of forms by other apps: extra tabs and header/footer buttons, registered by the component name of the form.
 * Mount callbacks run when the form renders the tabs (after the record is loaded) and may return false to skip the item.
 */
export default class FormCustomizer {

  static tabs: any = {};
  static headerExtraButtons: any = {};
  static footerExtraButtons: any = {};

  /** Normalizes an app namespace for comparison ('Hubleto\\App\\X' and 'Hubleto/App/X' are equal). */
  static normalizeApp(app: any): string {
    return (typeof app == 'string' ? app : '').replace(/\\/g, '/').replace(/\/Loader$/, '');
  }

  /** True if an item registered with the options applies to a form of the given app. */
  static appliesTo(options: FormCustomizerOptions|undefined, parentApp?: any): boolean {
    if (!options || !options.parentApp) return true;
    return FormCustomizer.normalizeApp(options.parentApp) == FormCustomizer.normalizeApp(parentApp);
  }

  static addTab(
    componentName: string,
    tabUid: string,
    mount: (form: FormMeta) => boolean|FormTab,
    options?: FormCustomizerOptions,
  ) {
    if (!this.tabs[componentName]) {
      this.tabs[componentName] = {};
    }
    this.tabs[componentName][tabUid] = {mount: mount, options: options};
  }

  /** Tabs registered for the form, as an object { tabUid: { mount, options } }. */
  static getTabs(componentName: string, parentApp?: any): any {
    const tabs = {};
    const registered = this.tabs[componentName] ?? {};
    for (let tabUid in registered) {
      if (FormCustomizer.appliesTo(registered[tabUid].options, parentApp)) tabs[tabUid] = registered[tabUid];
    }
    return tabs;
  }

  static addFormHeaderExtraButton(
    componentName: string,
    mount: (form: FormMeta) => boolean|FormExtraButton,
    options?: FormCustomizerOptions,
  ) {
    if (!this.headerExtraButtons[componentName]) {
      this.headerExtraButtons[componentName] = [];
    }
    this.headerExtraButtons[componentName].push({mount: mount, options: options});
  }

  static getFormHeaderExtraButtons(componentName: string, parentApp?: any) {
    return (this.headerExtraButtons[componentName] ?? []).filter((b: any) => FormCustomizer.appliesTo(b.options, parentApp));
  }

  static addFormFooterExtraButton(
    componentName: string,
    mount: (form: FormMeta) => boolean|FormExtraButton,
    options?: FormCustomizerOptions,
  ) {
    if (!this.footerExtraButtons[componentName]) {
      this.footerExtraButtons[componentName] = [];
    }
    this.footerExtraButtons[componentName].push({mount: mount, options: options});
  }

  static getFormFooterExtraButtons(componentName: string, parentApp?: any) {
    return (this.footerExtraButtons[componentName] ?? []).filter((b: any) => FormCustomizer.appliesTo(b.options, parentApp));
  }

}
