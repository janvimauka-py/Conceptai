import React from 'react';

interface Props {
  children: React.ReactNode;
  environmentName?: string;
}

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class WebGLErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error.message || 'WebGL context unavailable' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-full h-[520px] rounded-card-lg bg-[#22283A] text-white flex flex-col items-center justify-center p-8 text-center space-y-3 border border-slate-700">
          <div className="text-sm font-bold uppercase tracking-wider text-[#70BFC1]">
            3D WebGL Fallback Active
          </div>
          <h3 className="text-lg font-bold">
            Unable to initialize 3D viewport for {this.props.environmentName || 'this simulation'}
          </h3>
          <p className="text-xs text-slate-300 max-w-md">
            Your device browser reported a WebGL rendering issue ({this.state.errorMessage}). Switch
            Quality to Low, enable hardware acceleration, or use the engineering analysis and
            calculation panels directly.
          </p>
          <button
            onClick={() => this.setState({ hasError: false, errorMessage: '' })}
            className="px-4 py-2 rounded-lg bg-[#526FC4] text-white text-xs font-bold hover:bg-[#415CB0] transition-colors"
          >
            Retry 3D Viewport
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
