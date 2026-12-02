import React, { Component } from 'react'

import InputLookup from "../components/fc/Inputs/Lookup";
import InputVarchar from "../components/fc/Inputs/Varchar";
import InputPassword from "../components/fc/Inputs/Password";
import InputTextarea from "../components/fc/Inputs/Textarea";
import InputInt from "../components/fc/Inputs/Int";
import InputBoolean from "../components/fc/Inputs/Boolean";
import InputColor from "../components/fc/Inputs/Color";
import InputFile from "../components/fc/Inputs/File";
import InputImage from "../components/fc/Inputs/Image";
import InputTags from "../components/cc/Inputs/Tags2";
import InputDateTime from "../components/fc/Inputs/DateTime";
import InputEnumValues from "../components/fc/Inputs/EnumValues";
import InputCustomizer from './InputCustomizer';

export function InputFactory(inputProps: any): React.JSX.Element {
  let inputToRender: React.JSX.Element = <></>;
  let description: any = inputProps.description;
  let inputType = description?.type ?? '';

  if (!description) {
    return <div className="alert alert-warning">No description for input [{inputProps.inputName}]. Check console for error log.</div>
  }

  try {
    if (description.enumValues) {
      inputToRender = <InputEnumValues {...inputProps} enumValues={description.enumValues} enumCssClasses={description.enumCssClasses}/>
    } else {
      if (typeof description.reactComponent === 'string' && description.reactComponent !== '') {
        inputToRender = globalThis.hubleto.renderReactElement(description.reactComponent, inputProps) ?? <></>;
      } else if (InputCustomizer.hasFactory(inputType)) {
        console.log('hasda');
        inputToRender = InputCustomizer.getFactory(inputType)(inputProps);
      } else {
        switch (inputType) {
          case 'varchar': inputToRender = <InputVarchar {...inputProps} data={null} />; break;
          case 'password': inputToRender = <InputPassword {...inputProps} />; break;
          case 'text': inputToRender = <InputTextarea {...inputProps} />; break;
          case 'json': inputToRender = <InputTextarea {...inputProps} />; break;
          case 'decimal': case 'int': case 'currency': inputToRender = <InputInt {...inputProps} data={null} />; break;
          case 'boolean': inputToRender = <InputBoolean {...inputProps} />; break;
          case 'lookup': inputToRender = <InputLookup {...inputProps} />; break;
          case 'color': inputToRender = <InputColor {...inputProps} />; break;
          //@ts-ignore
          case 'tags': inputToRender = <InputTags {...inputProps} model={description.model} recordId={inputProps.record.id} />; break;
          case 'file': inputToRender = <InputFile {...inputProps} />; break;
          case 'image': inputToRender = <InputImage {...inputProps} />; break;
          case 'datetime': case 'date': case 'time': inputToRender = <InputDateTime {...inputProps} type={description.type} />; break;
          default: inputToRender = <InputVarchar {...inputProps} data={null} />;
        }
      }
    }
  } catch (e) {
    inputToRender = <div className="alert alert-danger">Failed to initialize input of type {inputType} named {inputProps.inputName}. Check console for error log.</div>
    console.error('Failed to initialize input of type ' + inputType + ' named ' + inputProps.inputName);
    console.error(e);
  }

  return inputToRender;
}
