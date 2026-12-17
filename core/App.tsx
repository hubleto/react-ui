export type AppType = 'community' | 'external' | 'custom';

/**
 * Tab added to forms of another app by addCustomFormTab(). Read only by class-based forms (cc/FormExtended).
 * Function-based forms (fc/Form) use FormCustomizer.addTab() instead.
 */
export interface CustomFormTab {
  uid: string,
  title?: any,
  icon?: string,
  cssClass?: string,
  showCountFor?: string,
  isCustom?: boolean,
  onRender?: (form: any) => any,
  [key: string]: any,
}

export default class App {
  type: AppType;
  namespace: string;

  formHeaderButtons: Array<any> = [];
  customFormTabs: Array<CustomFormTab> = [];

  constructor() {
  }

  init() {
    //
  }

  addCustomFormTab(tab: CustomFormTab)
  {
    tab.isCustom = true;
    this.customFormTabs.push(tab);
  }

  getCustomFormTabs()
  {
    return this.customFormTabs;
  }

}
