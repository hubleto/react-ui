import React, { useState } from 'react';
import request from '../../core/Request';
import Translator from '../../core/Translator';
import InputFile from './Inputs/File';
import { type TableMeta } from './TableInterfaces';

export interface TableImportCsvFormProps {
  table: TableMeta,
  endpointParams: any,
}

const T = new Translator('Hubleto\\ReactUi', 'Components\\TableImportCsvForm');

/**
 * Imports records to a table from a CSV file. First runs a test import showing found records,
 * then the real import. Rendered by Table in a modal.
 */
const TableImportCsvForm = (props: TableImportCsvFormProps) => {
  const [csvData, setCsvData] = useState('');
  const [testResult, setTestResult] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);

  /**
   * Sends the CSV data to the import endpoint.
   *
   * @param testImport True: only parse the CSV and return found records.
   * @param data The CSV data.
   * @param onSuccess Called with the result.
   */
  const importCsv = (testImport: boolean, data: string, onSuccess: (result: any) => void) => {
    request.post(
      'api/table-import-csv',
      { ...props.endpointParams, testImport: testImport, csvData: data },
      {},
      onSuccess
    );
  }

  if (props.table.props.parentForm && !props.endpointParams) {
    return <div className='alert alert-danger'>
      {T.translate('This table does not support CSV import in nested forms.')}
    </div>;
  }

  const foundRecords = testResult?.foundRecords;

  return <div className="p-2">
    <div className="alert alert-info">
      {T.translate('How to import:')}
      <ul>
        <li className="ml-2">• {T.translate('Prepare your CSV file.')}</li>
        <li className="ml-2">• {T.translate('Upload the CSV file.')}</li>
        <li className="ml-2">• {T.translate('Start the import by clicking on "Run the import" button.')}</li>
      </ul>
    </div>
    <div style={{zoom: 2}}>
      <InputFile
        uid={props.table.uid + '_import_csv_file'}
        onChange={(input: any, value: any) => {
          const data = value?.fileData ?? '';
          setCsvData(data);
          setImportResult(null);
          importCsv(true, data, (result: any) => setTestResult(result));
        }}
        browseButtonText='Select CSV file'
        acceptType={['csv']}
      />
    </div>

    {foundRecords ? <div className='mt-2'>
      <div>{T.translate('Found following records')}</div>
      <table className='table-default dense'>
        <thead>
          <tr>
            {foundRecords[0] ? Object.keys(foundRecords[0]).map((colName) => <td key={colName}>{colName}</td>) : null}
          </tr>
        </thead>
        <tbody>
          {foundRecords.map((record: any, index: number) => <tr key={index}>
            {Object.keys(record).map((colName) => <td key={colName}>{record[colName] ?? ''}</td>)}
          </tr>)}
        </tbody>
      </table>
      <div>{T.translate('CSV file size: {{ size }} kB', undefined, undefined, { size: Math.round(csvData.length * 100 / 1024) / 100 })}</div>
      <div className='mt-2'>
        <button
          className="btn btn-large mt-2"
          onClick={() => {
            importCsv(false, csvData, (result: any) => {
              setTestResult(null);
              setImportResult(result);
              props.table.reload();
            });
          }}
        >
          <span className="icon"><i className="fas fa-download"></i></span>
          <span className="text">{T.translate('Run the import')}</span>
        </button>
      </div>
    </div> : null}

    {importResult ? <div className='mt-2'>
      <div className='alert alert-success'>{T.translate('Imported {{ count }} records.', undefined, undefined, { count: importResult.importedRecords })}</div>
      {importResult.failedImports && importResult.failedImports.length > 0 ? <div className='alert alert-danger mt-2'>
        <b>{T.translate('There were some errors during import.')}</b><br/>
        <br/>
        <pre className='text-xs overflow-x-auto'>{JSON.stringify(importResult.failedImports, null, 2)}</pre>
      </div> : null}
    </div> : null}
  </div>;
}

export default TableImportCsvForm;
