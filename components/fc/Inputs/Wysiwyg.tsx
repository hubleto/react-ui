import React from 'react'
import Input, { type InputProps, type InputMeta, InputMetaContext } from '../Input'

const ValueComponent = (props: InputProps) => {
  const input = React.useContext(InputMetaContext);
  return <div style={{fontFamily: 'courier', whiteSpace: 'pre-wrap'}}>{input.value}</div>;
}

const InputComponent = (props: InputProps) => {
  const input = React.useContext(InputMetaContext);

  return <div className='flex gap-2 w-full'>
    <textarea
      className={'w-full min-h-[15em]' + (input.invalid ? ' invalid' : '')}
      style={{fontFamily: 'courier', whiteSpace: 'nowrap', padding: '0.5em'}}
      value={input.value ?? ''}
      onChange={(e) => input.changeValue(e.currentTarget.value)}
      disabled={input.readonly}
    />
  </div>;
}

const WysiwygInput = (props: InputProps) => {
  return <Input
    inputClassName='wysiwyg'
    isInitialized={true}
    renderValueComponent={(input: InputMeta) => <ValueComponent {...props} />}
    renderInputComponent={(input: InputMeta) => <InputComponent {...props} />}
    {...props}
  />;
};

export default WysiwygInput;
