import React, { useState } from 'react'
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs/components/prism-core';
import 'prismjs/components/prism-markup';
//@ts-ignore
import 'prismjs/themes/prism.css'; //Example style, you can use another
import Translator from "@hubleto/react-ui/core/Translator";
import Input, { type InputMeta, InputMetaContext, type InputProps } from "../Input";

const translate = new Translator(
  'Hubleto\\ReactUi',
  'Components\\Inputs\\TextareaWithHtmlPreview'
).translate;

const ValueComponent = ({ parent }) => {
  const input = React.useContext(InputMetaContext);

  return <div className='card w-full'>
    <div className='card-body w-full'>
      <iframe
        src="about:blank"
        className='w-full min-h-64'
        srcDoc={parent.textareaValue}
      />
    </div>
  </div>;
}

const InputComponent = ({ parent }) => {
  const input = React.useContext(InputMetaContext);
  const textareaValue = parent.textareaValue ?? '';

  let editorStyle: any = {
    overflow: 'auto',
    fontFamily: 'monospace',
    fontSize: 11,
    maxWidth: '1200px',
  };
  let wrapperStyle: any = {};

  if (parent.showPreview) {
    return <div className='card w-full'>
      <div className='card-header'>
        <div>
          {/* {translate('Preview', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\TextareaWithHtmlPreview')} */}
          <button
            className='btn btn-small btn-transparent'
            onClick={() => { parent.setShowPreview(false); }}
          >
            <span className='icon'><i className='fas fa-pencil'></i></span>
            <span className='text'>{translate('Edit', 'Hubleto\\Erp\\Loader','Components\\Inputs\\TextareaWithHtmlPreview')}</span>
          </button>
        </div>
        {/* <div>
          <button
            className='btn btn-small btn-transparent'
            onClick={() => { this.setState({isFullscreen: !this.state.isFullscreen}); }}
          >
            <span className='icon'><i className='fas fa-expand'></i></span>
            <span className='text'>{this.translate('Toggle fullscreen', 'Hubleto\\Erp\\Loader','Components\\Inputs\\TextareaWithHtmlPreview')}</span>
          </button>
        </div> */}
      </div>
      <div className='card-body w-full'>
        {textareaValue == '' ? <div className='bg-gray-100 p-12 text-center'>Empty</div>
        : <iframe
          src="about:blank"
          className='w-full min-h-64'
          srcDoc={parent.textareaValue}
        />}
      </div>
    </div>;
  } else {

    return <div className='card h-full'>
      <div className='card-header'>
        <div>
          {/* {translate('Source', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\TextareaWithHtmlPreview')} */}
          <button
            className='btn btn-small btn-transparent'
            onClick={() => { parent.setShowPreview(true); }}
          >
            <span className='icon'><i className='fas fa-eye'></i></span>
            <span className='text'>{translate('Show preview', 'Hubleto\\Erp\\Loader','Components\\Inputs\\TextareaWithHtmlPreview')}</span>
          </button>
        </div>
        <div>
          <button
            className='btn btn-small btn-transparent'
            onClick={() => { parent.setIsFullscreen(!parent.isFullscreen); }}
          >
            <span className='icon'><i className='fas fa-expand'></i></span>
            <span className='text'>{translate('Toggle fullscreen', 'Hubleto\\Erp\\Loader','Components\\Inputs\\TextareaWithHtmlPreview')}</span>
          </button>
        </div>
      </div>
      <div className='card-body flex flex-col overflow-y-auto'>
        <Editor
          className="w-full overflow-y"
          value={textareaValue ?? ''}
          onValueChange={(newValue) => {
            parent.setTextareaValue(newValue);
            input.changeValue(newValue)
          }}
          highlight={code => highlight(code, languages.markup)}
          padding={10}
          style={editorStyle}
        />
      </div>
    </div>;
  }
}

const TextareaWithHtmlPreview = (props: InputProps) => {

  const [textareaValue, setTextareaValue] = useState(props.value);
  const [previewInvalidated, setPreviewInvalidated] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showPreview, setShowPreview] = useState(true);

  const myself = {
    props,
    textareaValue, setTextareaValue,
    previewInvalidated, setPreviewInvalidated,
    isFullscreen, setIsFullscreen,
    showPreview, setShowPreview,
  }

  return <Input
    inputClassName='textarea-with-html-preview'
    isInitialized={true}
    renderValueComponent={(input: InputMeta) => <ValueComponent parent={myself} />}
    renderInputComponent={(input: InputMeta) => <InputComponent parent={myself} />}
    {...props}
  />;
};

export default TextareaWithHtmlPreview;

