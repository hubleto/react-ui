import React, { useState } from 'react'
import Input, { type InputProps, type InputMeta, InputMetaContext } from '../Input'

interface BooleanInputProps extends InputProps {
  yesText?: string,
  noText?: string,
  yesBtnClass?: string,
  noBtnClass?: string,
}

const ValueComponent = (props: BooleanInputProps) => {
  const input = React.useContext(InputMetaContext);
  if (input.value) {
    return <span className="text-green-600" style={{fontSize: '1.2em'}}>✓</span>;
  } else {
    return <span className="text-red-600" style={{fontSize: '1.2em'}}>✕</span>;
  }
}

const InputComponent = (props: BooleanInputProps) => {
  const input = React.useContext(InputMetaContext);

  return <div className='list horizontal'>
    <div
      className={
        (input.cssClass ?? '')
        + ' ' + 'btn btn-list-item p-0'
        + ' ' + (input.value ? (props.yesBtnClass ?? 'btn-success') : 'btn-transparent')
      }
      onClick={() => { if (!input.readonly) input.changeValue(1)}}
    >
      <span className='text text-nowrap'>{props.yesText ?? (input.description.title ?? <i className='fas fa-check'></i>)}</span>
    </div>
    <div
      className={
        (input.cssClass ?? '')
        + ' ' + 'btn btn-list-item p-0'
        + ' ' + (input.value ? 'btn-transparent' : (props.noBtnClass ?? 'btn-danger'))
      }
      onClick={() => { if (!input.readonly) input.changeValue(0)}}
    >
      <span className='text text-nowrap'>{props.noText ?? <i className='fas fa-times'></i>}</span>
    </div>
  </div>;
}

const BooleanInput = (props: BooleanInputProps) => {
  return <Input
    inputClassName='boolean'
    isInitialized={true}
    {...props}
    renderValueComponent={(input: InputMeta) => <ValueComponent {...props} />}
    renderInputComponent={(input: InputMeta) => <InputComponent {...props} />}
  />;
};

export default BooleanInput;
