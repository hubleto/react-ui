import React, { useState, useEffect } from 'react';
import request from '../../core/Request';
import Translator from '../../core/Translator';
import { type TableMeta } from './TableInterfaces';

export interface TableColumnsCustomizeProps {
  table: TableMeta,
  onClose: () => void,
}

// Translation context of the former cc/TableExtendedColumnsCustomize, kept for existing translations.
const T = new Translator('Hubleto\\Erp\\Loader', 'Components\\TableExtendedColumnsCustomize');

/**
 * Shows, hides and reorders (drag and drop) columns of a table. Changes are saved immediately.
 * Rendered by Table in a modal.
 */
const TableColumnsCustomize = (props: TableColumnsCustomizeProps) => {
  const [record, setRecord] = useState<any>(null);
  const [draggedKey, setDraggedKey] = useState<string>(null);

  const endpointParams = { model: props.table.model, tag: props.table.tag };

  useEffect(() => {
    request.get('api/get-table-columns-customize', endpointParams, (res: any) => {
      if (res.status == 'success') setRecord(res.data);
    });
  }, []);

  /**
   * Saves the columns and reloads the table.
   *
   * @param columns Columns to save.
   */
  const saveRecord = (columns: any): void => {
    request.post('api/save-table-columns-customize', { ...endpointParams, record: columns }, {}, (data: any) => {
      if (data.status == 'success') props.table.reload();
    });
  }

  const resetRecord = (): void => {
    request.post('api/reset-table-columns-customize', { ...endpointParams, record: record }, {}, (data: any) => {
      if (data.status == 'success') {
        props.onClose();
        props.table.reload();
      }
    });
  }

  const toggleColumn = (key: string): void => {
    const columns = { ...record, [key]: { ...record[key], is_hidden: !record[key].is_hidden } };
    setRecord(columns);
    saveRecord(columns);
  }

  const onDragOver = (e: React.DragEvent, key: string): void => {
    e.preventDefault();
    if (draggedKey === key) return;

    let entries = Object.entries(record);
    const draggedIdx = entries.findIndex(([k]) => k === draggedKey);
    const targetIdx = entries.findIndex(([k]) => k === key);

    const [removed] = entries.splice(draggedIdx, 1);
    entries.splice(targetIdx, 0, removed);

    setRecord(Object.fromEntries(entries));
  }

  const onDrop = (e: React.DragEvent): void => {
    e.preventDefault();
    setDraggedKey(null);
    saveRecord(record);
  }

  return <>
    <div className='modal-body'>
      {record ? <div className="p-2 flex flex-col gap-2">
        {Object.entries(record).map(([key, column]: [string, any]) => (
          <div
            className="w-[100%]"
            key={key}
            draggable
            onDragStart={(e) => { setDraggedKey(key); e.dataTransfer.effectAllowed = 'move'; }}
            onDragOver={(e) => onDragOver(e, key)}
            onDrop={onDrop}
          >
            <button className="btn btn-transparent w-[100%]" onClick={() => toggleColumn(key)}>
              <div className='flex flex-row items-center'>
                <span className="icon">
                  <i className="text-gray-500 fa fa-ellipsis-vertical"></i>
                </span>
                <span className="icon">
                  <input type="checkbox" checked={!column.is_hidden} readOnly />
                </span>
                <span className="text">{column.title}</span>
              </div>
            </button>
          </div>
        ))}
      </div> : null}
    </div>
    <div className='modal-footer'>
      <button className="btn btn-transparent" onClick={() => resetRecord()}>
        <span className="icon"><i className="fas fa-refresh"></i></span>
        <span className="text">{T.translate('Reset to default')}</span>
      </button>
    </div>
  </>;
}

export default TableColumnsCustomize;
