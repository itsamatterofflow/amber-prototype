// Not in Figma: app-level error fallback. Props: children.
import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="placeholder-page">
        <h1>Something went wrong</h1>
        <p>Try reloading the page.</p>
      </main>
    );
  }
}
