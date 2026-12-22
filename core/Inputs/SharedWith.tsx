import React, { Component } from 'react'
import LookupInput, { LookupInputProps, LookupInputState } from './Lookup'
import ModalSimple from "../ModalSimple";
import * as uuid from 'uuid';

interface SharedWithInputProps extends LookupInputProps {
  model?: string
  endpoint?: string,
  customEndpointParams?: any,
  urlAdd?: string,
  uiStyle?: 'default' | 'select' | 'buttons';
}

interface SharedWithInputState extends LookupInputState {
  data: Array<any>,
  model: string
  endpoint: string,
  customEndpointParams: any,
  showModal?: boolean,
}

export default class SharedWith extends LookupInput<SharedWithInputProps, SharedWithInputState> {
  static defaultProps = {
    inputClassName: 'shared-with',
    uid: uuid.v4(),
    id: uuid.v4(),
    uiStyle: 'default',
  }

  props: SharedWithInputProps;
  state: SharedWithInputState;

  getEndpointUrl() {
    return 'api/get-users';
  }

  renderValueElement() {
    return this.renderInputElement();
  }

  renderInputElement() {
    if (!this.state.data) return <>...</>;

    let valuesPerUser = this.state.value;

    try {
      valuesPerUser = JSON.parse(this.state.value);
    } catch (ex) {
      valuesPerUser = {};
    }

    if (!valuesPerUser) valuesPerUser = {};

    Object.keys(valuesPerUser).map((idUser: any) => {
      if (valuesPerUser[idUser] != 'read' && valuesPerUser[idUser] != 'modify') {
        delete valuesPerUser[idUser];
      }
    })

    return <>
      <button
        className="btn btn-transparent"
        onClick={() => { this.setState({showModal: true}); }}
      >
        <span className="icon"><i className="fas fa-share-nodes"></i></span>
        {Object.keys(valuesPerUser).length == 0 ? null 
         : Object.keys(valuesPerUser).length == 1 ?
           Object.keys(valuesPerUser).map((idUser: any) => {
            if (!this.state.data) return null;

            let user = this.state.data[idUser] ?? null;
            return (user ? <span className="text flex gap-4 text-xs">
              {valuesPerUser[idUser] == 'read' ? <i className='text-xs fas fa-eye pl-2'></i> : null}
              {valuesPerUser[idUser] == 'modify' ? <i className='text-xs fas fa-pencil pl-2'></i> : null}
              {user.nick ??
                (Array.from(user.first_name ?? '')[0]).toString()
                + (Array.from(user.last_name ?? '')[0]).toString()
              }
            </span> : null);
           })
          : <span className="text">{this.translate('Shared with', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')} {Object.keys(valuesPerUser).length}</span>
        }
      </button>
      {this.state.showModal ?
        <ModalSimple
          uid='projects_table_discussions_modal'
          isOpen={true}
          type='right'
          showHeader={true}
          title={<>
            <h2>{this.translate('Share', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</h2>
          </>}
          onClose={(modal: ModalSimple) => { this.setState({showModal: false}); }}
        >
          <table ref={this.refInput} className="table-default dense"><tbody>
            {Object.keys(this.state.data).map((key: any) => {
              const user = this.state.data[key] ?? null;
              const userId = user.id ?? 0;
              const value = valuesPerUser[userId] ?? '';
              return <tr>
                <td>{user.first_name} {user.last_name}</td>
                <td>
                  {user.photo ?
                    <img
                      src={globalThis.hubleto.config.uploadUrl + '/' + user.photo}
                      className='max-w-4 max-h-4 rounded-xl'
                    />
                  : null}
                </td>
                <td>{user.email}</td>
                <td>
                  <div className='btn-group'>
                    <button
                      className={'btn ' + (value == '' ? 'btn-primary' : 'btn-transparent')}
                      onClick={(event) => {
                        let newValue = valuesPerUser;
                        console.log(newValue);
                        delete newValue[userId];
                        console.log(newValue);
                        this.setState({value: JSON.stringify(newValue)});
                      }}
                    >
                      <span className='text text-nowrap'>{this.translate('Do not share', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</span>
                    </button>
                    <button
                      className={'btn ' + (value == 'read' ? 'btn-primary' : 'btn-transparent')}
                      onClick={(event) => {
                        let newValue = valuesPerUser;
                        newValue[userId] = 'read';
                        console.log(newValue);
                        this.setState({value: JSON.stringify(newValue)});
                      }}
                    >
                      <span className='icon'><i className='fas fa-eye'></i></span>
                    </button>
                    <button
                      className={'btn ' + (value == 'modify' ? 'btn-primary' : 'btn-transparent')}
                      onClick={(event) => {
                        let newValue = valuesPerUser;
                        newValue[userId] = 'modify';
                        console.log(newValue);
                        this.setState({value: JSON.stringify(newValue)});
                      }}
                    >
                      <span className='icon'><i className='fas fa-pencil'></i></span>
                    </button>
                  </div>
                  {/* <select
                    value={valuesPerUser[userId]}
                    onChange={(event) => {
                      valuesPerUser[userId] = event.currentTarget.value;
                    }}
                  >
                    <option value=''>{this.translate('Default access based on ownership', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</option>
                    <option value='read'>{this.translate('Can only read', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</option>
                    <option value='modify'>{this.translate('Can read and modify', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</option>
                  </select> */}
                </td>
              </tr>;
            })}
          </tbody></table>
          <div className='flex gap-2 items-center mt-4'>
            <button
              className='btn btn-add btn-large'
              onClick={() => {
                this.onChange(JSON.stringify(valuesPerUser));
                this.setState({showModal: false});
              }}
            >
              <span className='icon'><i className='fas fa-check'></i></span>
              <span className='text'>{this.translate('Share', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</span>
            </button>
            <div className='badge badge-info'>{this.translate('Sharing overrides default ownership permissions.', 'Hubleto\\Erp\\Loader', 'Components\\Inputs\\SharedWith')}</div>
          </div>
        </ModalSimple>
      : null}
    </>;
  }
}
