import React, { Component, createRef } from "react";
import Form, { FormProps, FormState } from "@hubleto/react-ui/core/Form";
import InputFile from "@hubleto/react-ui/core/Inputs/File";
import request from "@hubleto/react-ui/core/Request";

export interface TableExtendedImportCsvFormProps extends FormProps {}
export interface TableExtendedImportCsvFormState extends FormState {
  csvData: string,
  testResult?: any,
  importResult?: any,
}

export default class TableExtendedImportCsvForm<P, S> extends Form<TableExtendedImportCsvFormProps,TableExtendedImportCsvFormState> {
  static defaultProps: any = {
    ...Form.defaultProps
  };

  props: TableExtendedImportCsvFormProps;
  state: TableExtendedImportCsvFormState;

  refCsvFileInput: any;

  constructor(props: TableExtendedImportCsvFormProps) {
    super(props);
    this.refCsvFileInput = createRef();

    this.state = {
      ...this.getStateFromProps(props),
      csvData: '',
      testResult: null,
      importResult: null,
    };
  }

  renderTitle(): JSX.Element {
    return <>
      <h2>{this.translate('Import to CSV', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</h2>
      <small>{this.props.model}</small>
    </>;
  }

  renderWarningsOrErrors(): null|JSX.Element {
    return null;
  }

  renderFooter(): JSX.Element {
    return <></>;
  }

  renderHeaderLeft(): JSX.Element {
    return <></>;
  }

  renderHeaderRight(): JSX.Element {
    return this.renderCloseButton();
  }

  renderContent(): JSX.Element {
    const csvImportEndpointParams = this.props.parentTable.getCsvImportEndpointParams();

    if (this.props.parentTable.props.parentForm && !csvImportEndpointParams) {
      return <div className='alert alert-danger'>
        {this.translate('This table does not support CSV import in nested forms.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}
      </div>;
    } else {
      return <div className="p-2">
        <div className="alert alert-info">
          {this.translate('How to import:', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}
          <ul>
            <li className="ml-2">• {this.translate('Prepare your CSV file. Read', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')} <a href="" target="_blank" className="btn btn-transparent">{this.translate('this guide', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</a> {this.translate('to learn how the CSV file shall be structured.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</li>
            <li className="ml-2">• {this.translate('Upload the CSV file.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</li>
            <li className="ml-2">• {this.translate('Start the import by clicking on "Import from CSV" button.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</li>
          </ul>
        </div>
        <div style={{zoom: 2}}>
          <InputFile
            uid={this.props.parentTable.uid + '_import_csv_file'}
            ref={this.refCsvFileInput}
            onChange={(input: any, value: any) => {
              this.setState({csvData: value.fileData ?? ''});
              request.post(
                "api/table-import-csv",
                {
                  ...csvImportEndpointParams,
                  testImport: true,
                  csvData: value.fileData ?? '',
                },
                {},
                (result: any) => {
                  this.setState({testResult: result})
                }
              );
            }}
            uploadButtonText={this.translate('Select CSV file', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}
            acceptType={['csv']}
          />
        </div>

        {this.state.testResult && this.state.testResult.foundRecords ? <>
          <div className='mt-2'>
            <div>{this.translate('Found following records', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</div>
            <table className='table-default dense'>
              <thead>
                <tr>
                  {this.state.testResult.foundRecords[0] ? Object.keys(this.state.testResult.foundRecords[0]).map((colName) => {
                    return <td>{colName ?? ''}</td>;
                  }) : null}
                </tr>
              </thead>
              <tbody>
                {this.state.testResult.foundRecords.map((record, index) => {
                  return <tr>
                    {Object.keys(record).map((colName) => {
                      return <td>{record[colName] ?? ''}</td>;
                    })}
                  </tr>;
                })}
              </tbody>
            </table>
            <div>{this.translate('CSV file size', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}: {Math.round(this.state.csvData.length * 100 / 1024) / 100} kB</div>
            <div className='mt-2'>
              <button
                className="btn btn-large mt-2"
                onClick={() => {
                  request.post(
                    "api/table-import-csv",
                    {
                      ...csvImportEndpointParams,
                      testImport: false,
                      csvData: this.state.csvData,
                    },
                    {},
                    (result: any) => {
                      this.setState({
                        testResult: null,
                        importResult: result,
                      });
                      this.props.parentTable.reload();
                    }
                  );
                }}
              >
                <span className="icon"><i className="fas fa-download"></i></span>
                <span className="text">{this.translate('Run the import !', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</span>
              </button>
            </div>
          </div>
        </> : null}

        {this.state.importResult ? <div className='mt-2'>
          <div className='alert alert-success'>{this.translate('Imported {{ count }} records.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm', { count: this.state.importResult.importedRecords })}</div>
          {this.state.importResult.failedImports && this.state.importResult.failedImports.length > 0 ? <div className='alert alert-danger mt-2'>
            <b>{this.translate('Ooops. There were some errors during import.', 'Hubleto\\Erp\\Loader', 'Components\\TableExtendedImportCsvForm')}</b><br/>
            <br/>
            <pre className='text-xs overflow-x-auto'>{JSON.stringify(this.state.importResult.failedImports, null, 2)}</pre>
          </div> : null}
        </div> : null}
      </div>;
    }
  }

}
