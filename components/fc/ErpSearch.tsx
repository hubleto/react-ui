import React, { useEffect, useRef } from "react";
import request from "../../core/Request";
import Translator from "../../core/Translator";
import AsyncSelect from 'react-select/async'
import { components } from "react-select";

const T = new Translator('Hubleto\\Erp\\Loader', 'Components\\ErpSearch');

export interface ErpSearchProps {
  endpoint: string,
  endpointParams?: any,
}

/**
 * Renders one search result with its description and the app badge.
 */
const Option = (innerProps: any) => {
  return (
    <components.Option {...innerProps}>
      <div>{innerProps.data.label}</div>
      <div className="text-xs">{innerProps.data.description}</div>
      {innerProps.data.APP_SHORT_NAME ?
        <div className="badge badge-extra-small text-xs">
          <i className={"pr-2 fas fa-" + innerProps.data.APP_ICON}></i>
          {innerProps.data.APP_SHORT_NAME}
        </div>
      : null}
    </components.Option>
  )
}

/**
 * Global fulltext search. Focused by the Ctrl+K shortcut (see core/Loader).
 */
export default function ErpSearch(props: ErpSearchProps) {
  const searchRef = useRef<any>(null);

  useEffect(() => {
    globalThis.hubleto.reactElements['global-fulltext-search'] = { searchRef };
  }, []);

  /**
   * Loads search results for the typed query.
   */
  const loadOptions = (inputValue: string, callback: (options: Array<any>) => void) => {
    request.post(
      props.endpoint,
      {...props.endpointParams, query: inputValue},
      {},
      (results: any) => { callback(Object.values(results ?? {})); }
    );
  }

  /**
   * Navigates to the selected result.
   */
  const onChange = (item: any) => {
    if (item && item.url) {
      location.href = globalThis.hubleto.config.projectUrl + '/' + item.url;
    }
  }

  return <AsyncSelect
    ref={searchRef}
    isClearable={true}
    loadOptions={loadOptions}
    getOptionLabel={(option: any) => option.label}
    getOptionValue={(option: any) => option.id}
    onChange={onChange}
    components={{ Option }}
    placeholder={T.translate('[Ctrl+K] Search in Hubleto...')}
    noOptionsMessage={() => T.translate('No options')}
    className="hubleto-lookup"
    styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
    menuPosition="fixed"
    menuPortalTarget={document.body}
  />;
}
