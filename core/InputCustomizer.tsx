export interface InputFactory {
  inputType: string,
  factory: any,
}

export default class InputCustomizer {

  static factories: any = {};

  static setFactory(inputType: string, factory: any) {
    this.factories[inputType] = factory;
  }

  static hasFactory(inputType: string) {
    return this.factories.hasOwnProperty(inputType);
  }

  static getFactory(inputType: string) {
    return this.factories[inputType];
  }

}