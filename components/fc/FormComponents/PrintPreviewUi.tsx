import React, { useState, useEffect } from "react";
import Modal from "../Modal";
import Translator from "@hubleto/react-ui/core/Translator";
import Input from "./Input";
import HtmlFrame from "../../cc/HtmlFrame";
import { FormMetaContext } from "../Form";
import request from "@hubleto/react-ui/core/Request";
import { type ModalMeta } from "../ModalInterfaces";
import { useRecordField } from "../FormRecordStore";
import Spinner from "../Spinner";

export interface PrintPreviewUiProps {}

const T = new Translator('Hubleto/ReactUi', 'Components/Form/PrintPreview');

const PrintPreviewUi = React.memo((props: PrintPreviewUiProps) => {
  const form = React.useContext(FormMetaContext);
  const idTemplate: number = useRecordField('id_template', 0);

  const [htmlPreview, setHtmlPreview] = useState('');
  const [generatingPdf, setGeneratingPdf] = useState(false);

  const updatePreview = (idTemplate: number) => {
    request.post(
      'documents/api/get-preview-html',
      {
        model: form.model,
        recordId: form.id,
        idTemplate: idTemplate,
      },
      {},
      (result: any) => {
        setHtmlPreview(result.html);
      }
    );
  }

  const showPreviewVars = (): void => {
    request.post(
      'documents/api/get-preview-vars',
      {
        model: form.model,
        recordId: form.id,
      },
      {},
      (vars: any) => {
        setHtmlPreview('<pre>' + JSON.stringify(vars.vars, null, 2) + '</pre>');
      }
    );
  }

  const generatePdf = (): void => {
    request.post(
      'documents/api/generate-pdf',
      {
        model: form.model,
        recordId: form.id,
        documentName: form.getTitleAsText(),
      },
      {},
      (result: any) => {
        if (result && result.pdfFile) {
          form.changeRecord({
            id_document: result.idDocument,
            pdf: result.pdfFile,
          }, () => {
            form.setShowPreviewUi(false);
            form.saveRecord();
          });
        }
      }
    );
  }

  useEffect(() => { updatePreview(idTemplate); }, []);

  return (form.showPreviewUi ? <Modal
    uid='projects_table_discussions_modal'
    isOpen={true}
    type='centered large theme-secondary'
    showHeader={true}
    title={<>
      <h2>{T.translate("Print", 'Hubleto\\Erp\\Loader', 'Components\\Form')}</h2>
    </>}
    onClose={(modal: ModalMeta) => { form.setShowPreviewUi(false); }}
  >
    <div className='flex gap-2 h-full'>
      <div className='flex-1 w-72 flex flex-col gap-2'>
        <div className='grow p-2 flex flex-col gap-2'>
          <div className='grow'>
            <Input field='id_template' customInputProps={{
              uiStyle: 'buttons-vertical',
              onChange: (input: any, value: any) => updatePreview(value),
            }}/>
          </div>
          <div className='flex flex-col gap-2'>
            <button
              className='btn btn-add-outline btn-large'
              onClick={() => {
                setGeneratingPdf(true);
                generatePdf();
              }}
            >
              <span className='icon'>{generatingPdf ? <Spinner size="xs" /> : <i className='fas fa-file-pdf'></i>}</span>
              <span className='text'>{T.translate('Generate PDF')}</span>
            </button>
            <button
              className='btn btn-add-outline btn-large'
              onClick={() => {
                const iframe = window.frames[form.uid + '_preview'];
                const origDocumentTitle = document.title;

                document.title += form.getTitleAsText();

                iframe.contentWindow.focus();
                iframe.contentWindow.print();

                document.title = origDocumentTitle;
              }}
            >
              <span className='icon'><i className='fas fa-print'></i></span>
              <span className='text'>{T.translate('Print')}</span>
            </button>
          </div>
        </div>
        <Input field='id_document' readonly={true} />
      </div>
      <div className='flex-3 flex flex-col'>
        <div className="flex flex-row justify-end m-2">
          <Input field='pdf' renderOnlyInputField customInputProps={{readonly: true}} />
          <button className="btn btn-close" onClick={() => form.setShowPreviewUi(false)}>
            <span className="icon"><i className="fas fa-xmark"></i></span>
          </button>
        </div>
        <div className='w-full h-full card mt-2'>
          <div className="card-body" style={{height: "calc(100% - 5em)"}}>
            <HtmlFrame
              uid={form.uid + '_preview'}
              className='w-full h-full'
              iframeId={form.uid + '_preview'}
              content={htmlPreview}
            />
          </div>
          {/* <div className='card-footer'>
            <a
              href='#'
              onClick={() => {
                showPreviewVars();
              }}
            >{T.translate('Show variables available in template')}</a>
          </div> */}
        </div>
      </div>
    </div>
  </Modal> : null);
}, () => true);

export default PrintPreviewUi;