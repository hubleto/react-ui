import React, { Component } from 'react'
import { Input, InputProps, InputState } from '../Input'
import "flatpickr/dist/themes/material_blue.css";
import Flatpickr from "react-flatpickr";
import moment, { Moment } from "moment";
import * as uuid from 'uuid';

/**
 * True for values which do not represent a date: empty, zero date (0000-00-00) or unparsable.
 * Such values must be shown as empty, not as 01.01.1970.
 */
export const isEmptyDate = (dateString: any): boolean => {
  if (dateString === null || dateString === undefined) return true;
  const str = String(dateString).trim();
  if (str === '' || str.startsWith('0000-00-00')) return true;
  return isNaN(new Date(str).getTime());
}

export const dateToEUFormat = (dateString: string): string => {
  if (isEmptyDate(dateString) || dateString.length != 10) {
    return '';
  } else {
    let d = new Date(dateString);

    return ('0' + d.getDate()).slice(-2) + "."
      + ('0' + (d.getMonth() + 1)).slice(-2)
      + "." + d.getFullYear()
      ;
  }
}

export const datetimeToEUFormat = (dateString: string): string => {
  if (isEmptyDate(dateString)) return '';

  let d = new Date(dateString);

  return ('0' + d.getDate()).slice(-2) + "."
    + ('0' + (d.getMonth() + 1)).slice(-2)
    + "." + d.getFullYear()
    + " " + ('0' + d.getHours()).slice(-2)
    + ":" + ('0' + d.getMinutes()).slice(-2)
    + ":" + ('0' + d.getSeconds()).slice(-2)
  ;
}

interface DateTimeInputProps extends InputProps {
  type: 'date' | 'time' | 'datetime',
  showReadable?: boolean,
}

export default class DateTime extends Input<DateTimeInputProps, InputState> {
  static defaultProps = {
    inputClassName: 'datetime',
    uid: uuid.v4(),
    id: uuid.v4(),
  }

  props: DateTimeInputProps;

  fp: any

  options: any = {
    allowInput: false,
    locale: {
      weekdays: {
        shorthand: ['Ne.', 'Po.', 'Ut.', 'St.', 'Št.', 'Pi.', 'So.'],
        longhand: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      },
      months: {
        shorthand: ['Jan', 'Feb', 'Mar', 'Apr', 'Máj', 'Jún', 'Júl', 'Aug', 'Sep', 'Okt', 'Nov', 'Dec'],
        longhand: ['Január', 'Február', 'Marec', 'Apríl', 'Máj', 'Jún', 'Júl', 'August', 'September', 'Október', 'November', 'December']
      },
      weekStart: 1
    }
  };

  constructor(props: DateTimeInputProps) {
    super(props);

    switch (props.type) {
      case 'datetime':
        this.options = {...this.options, enableTime: true, showMonths: 2, dateFormat: 'd.m.Y H:i:S'};
      break;
      case 'date':
        this.options = {...this.options, showMonths: 2, weekNumbers: true, dateFormat: 'd.m.Y'};
      break;
      case 'time':
        this.options = {
          ...this.options,
          ...{
            dateFormat: 'H:m',
            enableTime: true,
            noCalendar: true,
            time_24hr: true,
            minuteIncrement: 15,
            showMonths: 2,
          }
        };
      break;
    }

    this.state = this.getStateFromProps(props);
  }

  getStateFromProps(props: InputProps) {
    return {
      ...this.state, // Parent state
      isInitialized: true,
    };
  }


  onChange(value: any) {
    if (value === null) {
      value = '';
    } else if (value != '') {
      switch (this.props.type) {
        case 'datetime':
          value = moment(value).format('YYYY-MM-DD H:mm:s');
        break;
        case 'date':
          value = moment(value).format('YYYY-MM-DD');
        break;
        case 'time':
          value = moment(value).format('HH:mm');
        break;
      }
    }

    super.onChange(value);
  }

  renderReadableInfo(value: any) {
    let days = moment(value).diff(moment(), 'days');
    let info = (
      days < -365 ? "(more than a year ago)" :
      days < -30*6 ? "(more than 6 months ago)" :
      days < -30*3 ? "(more than 3 months ago)" :
      days < -30 ? "(more than a month ago)" :
      days < -14 ? "(more than 2 weeks ago)" :
      days < -7 ? "(more than a week ago)" :
      days < -1 ? "(" + (-days) + " days ago)" :
      days == -1 ? "(yesterday)" :
      days == 0 ? "(today)" :
      days == 1 ? "(tomorrow)" :
      days > 365 ? "(in a year)" :
      days > 30*6 ? "(in 6-12 months)" :
      days > 30*3 ? "(in 3-6 months)" :
      days > 30 ? "(in 1-3 months)" :
      days > 14 ? "(in 2-4 weeks)" :
      days > 7 ? "(in 1-2 weeks)" :
      days > 1 ? "(in " + days + " days)" :
      ""
    );

    return (info == '' ? null : <div className="text-blue-400">{info}</div>);
  }

  renderValueElement() {
    let value = this.state.value;
    let valueFormatted = this.state.value;

    if (value && !(this.props.type != 'time' && isEmptyDate(value))) {
      switch (this.props.type) {
        case 'datetime':
          valueFormatted = moment(value).format('DD.MM.YYYY H:mm:s');
        break;
        case 'date':
          valueFormatted = moment(value).format('DD.MM.YYYY');
        break;
      }

      return <div className='flex'>
        <div className="flex gap-2 items-center">
          <i className="fas fa-calendar-days mr-2"></i>
          {valueFormatted}
        </div>
        {this.props.showReadable ? <div className="text-xs">{this.renderReadableInfo(value)}</div> : null}
      </div>
    } else {
      return super.renderValueElement();
    }
  }

  renderInputElement() {
    let value: any = this.state.value;
    let defaultPlaceholder;
    let icon = '';

    switch (this.props.type) {
      case 'datetime':
        icon = 'fas fa-clock';
        value = datetimeToEUFormat(this.state.value);
        defaultPlaceholder = this.translate('Year-Month-Day Hour:Min:Sec','Hubleto\\Erp\\Loader','Components\\Inputs\\DateTime');
      break;
      case 'date':
        icon = 'fas fa-calendar';
        value = dateToEUFormat(this.state.value);
        defaultPlaceholder = this.translate('Year-Month-Day','Hubleto\\Erp\\Loader','Components\\Inputs\\DateTime');
      break;
      case 'time':
        icon = 'fas fa-clock';
        this.options = {
          ...this.options,
          ...{
            dateFormat: 'H:i',
            enableTime: true,
            noCalendar: true,
            time_24hr: true,
            minuteIncrement: 15
          }
        };
        defaultPlaceholder = 'Hour:Min:Sec';
      break;
    }

    const readableInfo = (this.props.showReadable ? this.renderReadableInfo(this.state.value) : null);

    return <div className="flex gap-2">
      <div className="flex gap-2 items-center">
        <i className={icon}></i>
        <div style={{minWidth: "8em"}}>
          <Flatpickr
            ref={this.refInput}
            value={value}
            onChange={(data: Date[]) => {
              this.onChange(data[0] ?? null)
            }}
            className={
              (this.state.invalid ? 'is-invalid' : '')
              + " " + (this.props.cssClass ?? "")
              + " " + (this.state.readonly ? "bg-muted" : "")
            }
            placeholder={this.props.description?.placeholder ?? defaultPlaceholder}
            disabled={this.state.readonly}
            options={this.options}
          />
        </div>
        {readableInfo ? <div className="text-xs">{readableInfo}</div> : null}
        <div>
          {this.state.readonly ? null :
            <button
              className="btn btn-small btn-transparent ml-2"
              onClick={() => {
                if (!this.refInput?.current?.flatpickr) return;
                this.refInput.current.flatpickr.clear();
              }}
            >
              <span className="icon"><i className="fas fa-times"></i></span>
            </button>
          }
        </div>
      </div>
    </div>;
  }
}
