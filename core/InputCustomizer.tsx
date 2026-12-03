export interface InputRenderer {
  inputType: string,
  renderer: any,
}

export default class InputCustomizer {

  static renderers: any = {};

  static setRendererForType(inputType: string, renderer: any) {
    this.renderers[inputType] = renderer;
  }

  static hasRendererForType(inputType: string) {
    return this.renderers.hasOwnProperty(inputType);
  }

  static getRendererForType(inputType: string) {
    return this.renderers[inputType];
  }

}