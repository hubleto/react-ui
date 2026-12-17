import React, { Component } from 'react';

interface ErrorBoundaryProps {
  fallback: any,
  children: any,
}

interface ErrorBoundaryState {
  hasError: boolean,
}

/**
 * Renders the fallback instead of the children when rendering of the children fails.
 * Error boundaries can only be class components in React.
 */
export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  props: ErrorBoundaryProps;
  state: ErrorBoundaryState;

  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary');
    console.error(error, info);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }

    return this.props.children;
  }
}
